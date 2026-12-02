/**
 * Checks that bridge/portal/synthesis point at the chain's configured pauser.
 * A contract without pauser() (not upgraded yet) is a warning, a mismatch is an error.
 *
 * Usage: ENV=mainnet npm run check-pausers
 */
import { Contract } from '@ethersproject/contracts'

import { type EvmAddress, parseEvmAddress, ZeroEvmAddress } from '../../src/addresses'
import { parseConfigName } from '../../src/crosschain/config'
import { Deployment } from '../../src/crosschain/deployment'
import type { ChainConfig, Config } from '../../src/crosschain/types'
import { chainName } from '../shared/config'
import { evmProvider } from '../shared/rpc'

const env = parseConfigName(process.env.ENV ?? 'mainnet')
const config: Config = Deployment.named(env).config

const PAUSER_ABI = ['function pauser() view returns (address)']
const CONTRACTS = ['bridge', 'portal', 'synthesis'] as const

type Level = 'ok' | 'warn' | 'error'
type Result = { level: Level; message: string }

async function checkChain(chain: ChainConfig & { pauser: EvmAddress }): Promise<Result[]> {
    const provider = evmProvider(chain)
    const expected = chain.pauser

    return Promise.all(
        CONTRACTS.filter((name) => chain[name] !== ZeroEvmAddress).map(async (name): Promise<Result> => {
            const address = chain[name]
            const prefix = `[${chainName(chain.id)}] ${name} ${address}`
            let actual: EvmAddress
            try {
                actual = parseEvmAddress(await new Contract(address, PAUSER_ABI, provider).pauser())
            } catch (e) {
                // Revert means the contract has no pauser() yet; anything else is an RPC problem
                if ((e as { code?: string }).code === 'CALL_EXCEPTION') {
                    return { level: 'warn', message: `${prefix}: no pauser(), not upgraded yet` }
                }
                return { level: 'error', message: `${prefix}: pauser() call failed: ${(e as Error).message}` }
            }
            if (actual !== expected) {
                return { level: 'error', message: `${prefix}: pauser is ${actual}, config has ${expected}` }
            }
            return { level: 'ok', message: `${prefix}: ok` }
        })
    )
}

async function main() {
    const chains = config.chains.filter((chain): chain is ChainConfig & { pauser: EvmAddress } => !!chain.pauser)
    console.log(`checking pausers for env:${env}, ${chains.length} chains`)

    const results = (await Promise.all(chains.map(checkChain))).flat()

    const log = { ok: console.log, warn: console.warn, error: console.error }
    for (const level of ['ok', 'warn', 'error'] as const) {
        results.filter((r) => r.level === level).forEach((r) => log[level](`${level.toUpperCase()} ${r.message}`))
    }

    const count = (level: Level) => results.filter((r) => r.level === level).length
    console.log(`ok: ${count('ok')}, warn: ${count('warn')}, error: ${count('error')}`)
    if (count('error') > 0) process.exit(1)
}

main().catch((e) => {
    console.error(e)
    process.exit(1)
})
