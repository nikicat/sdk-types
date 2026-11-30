/**
 * ENG-1700: find synths that are active in omniPools but are stale
 * (deprecated in config or absent from config at all).
 *
 * Usage: ENV=mainnet npx tsx scripts/pool-audit/audit.ts
 */
import { Contract } from '@ethersproject/contracts'
import type { StaticJsonRpcProvider } from '@ethersproject/providers'
import fs from 'fs'
import { formatUnits } from '@ethersproject/units'

import ERC20 from '../config-cache/abis/ERC20.json' with { type: 'json' }
import { Fabric__factory, OmniPool__factory } from '../config-cache/contracts'
import { type ChainAddress, chainAddressOf, ZeroEvmAddress } from '../../src/addresses'
import { parseConfigName } from '../../src/crosschain/config'
import { Deployment } from '../../src/crosschain/deployment'
import type { DeployedToken } from '../../src/crosschain/deployedToken'
import type { OmniPoolConfig } from '../../src/crosschain/types'
import { chainConfigOf, chainName } from '../shared/config'
import { type PoolAsset, poolAssets, synthsOf } from '../shared/onchain'
import { evmProvider } from '../shared/rpc'

const env = parseConfigName(process.env.ENV ?? 'mainnet')
const deployment = Deployment.named(env)
const config = deployment.config

type Reason = 'deprecated' | 'not-in-config'

type Row = {
    reason: Reason
    chainId: number
    address: string
    symbol: string
    name: string
    poolAddress: string
    poolIndex: number
    poolName: string
    originalChainId?: number
    originalAddress?: string
    originalSymbol?: string
    liability: string
    cash: string
    covRatio: string // cash / liability
}

async function main() {
    // all real tokens of the config (its stables and BTC tokens), with their chain's metadata
    const realTokens: DeployedToken[] = deployment.tokens().filter((token) => !token.isSynthetic)
    const originals = await synthOriginals(realTokens)
    const { rows, totalActive } = await staleAssets(realTokens, originals)

    console.error(`active assets total: ${totalActive}, to deactivate: ${rows.length}`)

    const out = process.env.OUT
    if (out) {
        fs.writeFileSync(out, JSON.stringify(rows, null, 2))
        console.error(`written ${out}`)
    }

    printTable(rows)
}

/**
 * Returns a map from each synthetic on a pool's chain, by its chain and address, to the real token it represents. The
 * fabric of the pool's chain gives the synthetics.
 */
async function synthOriginals(realTokens: DeployedToken[]): Promise<Map<ChainAddress, DeployedToken>> {
    const originals = new Map<ChainAddress, DeployedToken>()
    for (const chainId of new Set(config.omniPools.map((pool) => pool.chainId))) {
        const chain = chainConfigOf(config, chainId)
        if (chain.fabric === ZeroEvmAddress) continue
        const fabric = Fabric__factory.connect(chain.fabric, evmProvider(chain))
        const synths = await synthsOf(fabric, realTokens)
        synths.forEach((synth, i) => {
            if (synth) originals.set(chainAddressOf({ chainId, address: synth }), realTokens[i])
        })
        console.error(
            `[${chainName(chainId)}] fabric knows ${originals.size} synths for ${realTokens.length} config tokens`
        )
    }
    return originals
}

/**
 * Walks every pool's active assets. Returns a row for each asset whose token the config deprecates or does not have,
 * and the count of active assets.
 */
async function staleAssets(
    realTokens: DeployedToken[],
    originals: Map<ChainAddress, DeployedToken>
): Promise<{ rows: Row[]; totalActive: number }> {
    const rows: Row[] = []
    let totalActive = 0
    for (const pool of config.omniPools) {
        const provider = evmProvider(chainConfigOf(config, pool.chainId))
        const assets = await poolAssets(OmniPool__factory.connect(pool.address, provider))
        const chainTokens = realTokens.filter((token) => token.chainId === pool.chainId)

        for (const asset of assets.filter(({ active }) => active)) {
            totalActive++
            // a real token hosted on the pool chain itself (e.g. WSIS)
            const realOnPoolChain = chainTokens.find((token) => token.address === asset.token)
            const original = originals.get(chainAddressOf({ chainId: pool.chainId, address: asset.token }))
            const reason = staleReason(realOnPoolChain ?? original)
            if (reason) rows.push(await staleRow(pool, asset, reason, original ?? realOnPoolChain, provider))
        }
        console.error(`[pool ${pool.coinGeckoId} ${pool.address}] lastIndex=${assets.length}`)
    }
    return { rows, totalActive }
}

/** Returns why an active pool asset is stale, given the config's token for it, or undefined when it is not. */
function staleReason(configToken: DeployedToken | undefined): Reason | undefined {
    if (!configToken) return 'not-in-config'
    return configToken.deprecated ? 'deprecated' : undefined
}

async function staleRow(
    pool: OmniPoolConfig,
    asset: PoolAsset,
    reason: Reason,
    original: DeployedToken | undefined,
    provider: StaticJsonRpcProvider
): Promise<Row> {
    const erc20 = new Contract(asset.token, ERC20, provider)
    const [symbol, name] = await Promise.all([erc20.symbol(), erc20.name()])
    return {
        reason,
        chainId: pool.chainId,
        address: asset.token,
        symbol,
        name,
        poolAddress: pool.address,
        poolIndex: asset.index,
        poolName: pool.coinGeckoId,
        originalChainId: original?.chainId,
        originalAddress: original?.address,
        originalSymbol: original?.symbol,
        liability: formatPoolAmount(asset.liability),
        cash: formatPoolAmount(asset.cash),
        covRatio: asset.liability.isZero()
            ? '—'
            : (Number(asset.cash.toString()) / Number(asset.liability.toString())).toFixed(3),
    }
}

// OmniPool stores cash/liability normalized to 18 decimals regardless of token decimals
function formatPoolAmount(amount: { toString(): string }): string {
    return Number(formatUnits(amount.toString(), 18)).toFixed(2)
}

// markdown table for the ticket
function printTable(rows: Row[]) {
    console.log(
        `| # | pool | pool address | index | chainId | synth address | symbol | name | original chainId | original | reason | liability | cash | cash/liab |`
    )
    console.log(`|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`)
    rows.forEach((r, i) => {
        const orig = r.originalChainId
            ? `${r.originalSymbol} @ ${chainName(r.originalChainId)} ${r.originalAddress}`
            : '—'
        console.log(
            `| ${i + 1} | ${r.poolName} | ${r.poolAddress} | ${r.poolIndex} | ${r.chainId} | ${r.address} | ${r.symbol} | ${r.name} | ${r.originalChainId ?? '—'} | ${orig} | ${r.reason} | ${r.liability} | ${r.cash} | ${r.covRatio} |`
        )
    })
}

main().catch((e) => {
    console.error(e)
    process.exit(1)
})
