import { Contract } from '@ethersproject/contracts'
import { StaticJsonRpcProvider } from '@ethersproject/providers'
import fs from 'fs'

import ERC20 from './abis/ERC20.json' with { type: 'json' }
import { isChangellyNativeChainId, isThorChainL1DestChainId } from '../../src/crosschain/constants'
import type { Bridge, Fabric, MetaRouter, OmniPool, Portal, Synthesis } from './contracts'
import {
    Bridge__factory,
    Fabric__factory,
    MetaRouter__factory,
    OmniPool__factory,
    Portal__factory,
    Synthesis__factory,
} from './contracts'
import {
    type OmniPoolEntryInput,
    type OmniPoolTokenEntryInput,
    parseConfigCacheData,
    realTokenReferences,
    type SyntheticTokenEntry,
} from '../../src/crosschain/config/cache/types'
import { type ConfigName, shippedConfigs } from '../../src/crosschain/config'
import {
    type ChainConfig,
    type Config,
    configSchema,
    type EvmAddress,
    type OmniPoolConfig,
    parseEvmAddress,
} from '../../src/crosschain/types'
import { ZeroEvmAddress } from '../../src/addresses'
import { ChainId } from '../../src/constants'
import { chainConfigOf } from '../shared/config'
import { poolAssets, synthsOf } from '../shared/onchain'
import { evmProvider } from '../shared/rpc'

// A token of the deployment, real or synthetic, by its chain and address.
type DeploymentToken = { chainId: ChainId; address: EvmAddress }

// symBTC on Ethereum is a synthetic; the portal does not whitelist it.
const SYM_BTC_ON_ETHEREUM = parseEvmAddress('0x81C3060Ba8E87c06a493A5549e202Ee3741a794C')

// The chains whose synthesis metaRouter() checkMetarouters does not compare with the config. The script came with
// this list (commit 12e346a, 2026-06-24) and the note "because there is a separate metarouter for btc integration";
// nothing records more. Today only Ethereum has a BTC config's symBtcHelper (mainnet and beta).
const SYNTHESIS_METAROUTER_UNCHECKED: ReadonlySet<ChainId> = new Set([
    ChainId.ARBITRUM_MAINNET,
    ChainId.ZKSYNC_MAINNET,
    ChainId.BSC_MAINNET,
    ChainId.ETH_MAINNET,
])

function hasEvmContracts(chain: ChainConfig): boolean {
    return chain.chain.kind !== 'ton' && chain.chain.kind !== 'solana' && !isChangellyNativeChainId(chain.id)
}

export class Builder {
    public readonly config: Config
    private providers: Map<ChainId, StaticJsonRpcProvider>

    public constructor(private readonly configName: ConfigName) {
        // Not Deployment.named(configName).config: a Deployment loads the config cache, which this rebuilds.
        this.config = configSchema.parse(shippedConfigs[configName])

        this.providers = new Map(
            this.config.chains
                .filter((chainConfig) => !isChangellyNativeChainId(chainConfig.id))
                .map((chainConfig) => [chainConfig.id, evmProvider(chainConfig)])
        )
    }

    public async build() {
        await this.checkPortalTokensWhitelisted()
        await this.checkTransmitters()
        await this.checkMetarouters()
        const tokens = await this.buildSynthetics()
        const omniPools = await this.buildOmniPools([...realTokenReferences(this.config), ...tokens])

        const jsonData = JSON.stringify(parseConfigCacheData({ omniPools, tokens }))
        await fs.promises.writeFile(`./src/crosschain/config/cache/${this.configName}.json`, jsonData)
    }

    // === private ===

    private async checkTransmitters() {
        console.log('checkTransmitters')
        const chains = this.config.chains
        for (let i = 0; i < chains.length; i++) {
            const chain = chains[i]

            if (!hasEvmContracts(chain)) {
                continue
            }

            const bridge = this.bridge(chain.id)

            if (chain.portal !== ZeroEvmAddress) {
                const ok = await bridge.isTransmitter(chain.portal)
                if (!ok) {
                    throw new Error(`${chain.id} Portal is not transmitter`)
                }
            }
            if (chain.synthesis !== ZeroEvmAddress) {
                const ok = await bridge.isTransmitter(chain.synthesis)
                if (!ok) {
                    throw new Error(`${chain.id} Synthesis is not transmitter`)
                }
            }
        }
    }

    private async checkPortalTokensWhitelisted() {
        console.log('checkPortalTokensWhitelisted')
        const checks = this.config.chains
            .filter((chain) => hasEvmContracts(chain) && chain.portal !== ZeroEvmAddress)
            .flatMap((chain) => {
                const portal = this.portal(chain.id)
                return chain.stables
                    .filter((token) => token.address !== SYM_BTC_ON_ETHEREUM)
                    .map(async (token) => ({
                        chainId: chain.id,
                        token: token.address,
                        ok: await portal.tokenWhitelist(token.address),
                    }))
            })
        const notWhitelisted = (await Promise.all(checks)).find((result) => !result.ok)
        if (notWhitelisted) {
            throw new Error(`${notWhitelisted.chainId} Token ${notWhitelisted.token} is not whitelisted on portal`)
        }
    }

    private async checkMetarouters() {
        console.log('checkMetarouters')
        const chains = this.config.chains

        const promises = chains.map(async (chain) => {
            const metaRouterAddressFromConfig = chain.metaRouter

            if (
                !hasEvmContracts(chain) ||
                chain.chain.kind === 'btc' ||
                chain.chain.kind === 'perp' ||
                isThorChainL1DestChainId(chain.id)
            ) {
                return
            }

            // New-metaRouter-only chains (Robinhood, Stable, ...): the contract is its own
            // gateway, portal may be wired to it or to the executor — nothing to verify here
            if (metaRouterAddressFromConfig === chain.metaRouterGateway) {
                console.log(chain.id, 'Skip metaRouter checks')
                return
            }

            const portal = this.portal(chain.id)
            let portalMetaRouter
            if (chain.portal !== ZeroEvmAddress) {
                portalMetaRouter = parseEvmAddress(await portal.callStatic.metaRouter())
            }

            const synthesis = this.synthesis(chain.id)
            let synthesisMetaRouter
            if (chain.synthesis !== ZeroEvmAddress && !SYNTHESIS_METAROUTER_UNCHECKED.has(chain.id)) {
                synthesisMetaRouter = parseEvmAddress(await synthesis.callStatic.metaRouter())
            }

            if (
                (portalMetaRouter && metaRouterAddressFromConfig !== portalMetaRouter) ||
                (synthesisMetaRouter && metaRouterAddressFromConfig !== synthesisMetaRouter)
            ) {
                console.log(chain.id, {
                    metaRouterAddressFromConfig,
                    portalMetaRouter,
                    synthesisMetaRouter,
                })
                throw new Error(`MetaRouter mismatch for ${chain.id}`)
            }

            const metaRouterGatewayAddressFromConfig = chain.metaRouterGateway

            const metaRouter = this.metaRouter(chain.id)
            const metaRouterGatewayAddressFromContract = parseEvmAddress(
                await metaRouter.callStatic.metaRouterGateway()
            )

            if (metaRouterGatewayAddressFromConfig !== metaRouterGatewayAddressFromContract) {
                console.log(chain.id, {
                    metaRouterGatewayAddressFromConfig,
                    metaRouterGatewayAddressFromContract,
                })
                throw new Error(`MetaRouter mismatch for ${chain.id}`)
            }
        })
        await Promise.all(promises)
    }

    // Returns the omni pools with their tokens by address (README, "Deployments and chains").
    private async buildOmniPools(tokens: DeploymentToken[]): Promise<OmniPoolEntryInput[]> {
        const info: OmniPoolEntryInput[] = []

        for (let i = 0; i < this.config.omniPools.length; i++) {
            const currentOctoPool = this.config.omniPools[i]
            console.log({ octoPool: i })
            const assets = await poolAssets(this.omniPool(currentOctoPool))
            const poolTokens = assets.flatMap(({ index, active, token: address }): OmniPoolTokenEntryInput[] => {
                if (!active) {
                    console.log(`!active. skip index ${index}`)
                    return []
                }
                const token = tokens.find((t) => t.address === address && t.chainId === currentOctoPool.chainId)
                if (!token) {
                    console.log(`token ${address} doesn't exist. skip index ${index}`)
                    return []
                }
                return [{ index, address: token.address }]
            })

            info.push({
                ...currentOctoPool,
                tokens: poolTokens,
            })
        }

        return info
    }

    // Returns the synthetics with only what is read on chain (README, "Deployments and chains").
    private async buildSynthetics(): Promise<SyntheticTokenEntry[]> {
        const realTokens = realTokenReferences(this.config)
        const synthetics: SyntheticTokenEntry[] = []

        const chainsWithFabric = this.config.chains.filter((chain) => chain.fabric !== ZeroEvmAddress)

        // --- On this network exists synthetic tokens ---
        for (const chainWithFabric of chainsWithFabric) {
            console.log(`Get fabric in chain ${chainWithFabric.id}`)

            const fabric = this.fabric(chainWithFabric.id)
            const synthTokenAddresses = await synthsOf(fabric, realTokens)

            for (let j = 0; j < synthTokenAddresses.length; j++) {
                const address = synthTokenAddresses[j]
                if (!address) {
                    continue
                }
                synthetics.push(await this.synthetic(chainWithFabric.id, address, realTokens[j], fabric.provider))
            }
        }

        // --- BTC portals with their own Fabric (not the chain's one) ---
        for (const { btc, symBtcHelper } of this.config.btcConfigs) {
            if (!symBtcHelper.fabric) {
                continue
            }
            const alreadyFound = synthetics.some(
                (token) =>
                    token.chainId === symBtcHelper.chainId &&
                    token.chainFromId === btc.chainId &&
                    token.original.address === btc.address
            )
            if (alreadyFound) {
                continue
            }

            console.log(`Get BTC fabric ${symBtcHelper.fabric} in chain ${symBtcHelper.chainId}`)
            const fabric = Fabric__factory.connect(symBtcHelper.fabric, this.getProvider(symBtcHelper.chainId))
            const address = parseEvmAddress(await fabric.getSyntRepresentation(btc.address, btc.chainId))
            if (address === ZeroEvmAddress) {
                throw new Error(`BTC fabric ${symBtcHelper.fabric} has no representation of ${btc.address}`)
            }
            const original = { chainId: btc.chainId, address: btc.address }
            synthetics.push(await this.synthetic(symBtcHelper.chainId, address, original, fabric.provider))
        }

        return synthetics
    }

    private async synthetic(
        chainId: ChainId,
        address: EvmAddress,
        original: DeploymentToken,
        provider: Fabric['provider']
    ): Promise<SyntheticTokenEntry> {
        const erc20 = new Contract(address, ERC20, provider)
        return {
            chainId,
            address,
            name: await erc20.name(),
            symbol: await erc20.symbol(),
            chainFromId: original.chainId,
            original: { address: original.address },
        }
    }

    // === utility ===

    private chainConfig(chainId: ChainId): ChainConfig {
        return chainConfigOf(this.config, chainId)
    }

    private getProvider(chainId: ChainId): StaticJsonRpcProvider {
        const provider = this.providers.get(chainId)
        if (!provider) {
            throw new Error(`No provider for given chainId: ${chainId}`)
        }
        return provider
    }

    private fabric(chainId: ChainId): Fabric {
        const address = this.chainConfig(chainId).fabric

        return Fabric__factory.connect(address, this.getProvider(chainId))
    }

    private synthesis(chainId: ChainId): Synthesis {
        const address = this.chainConfig(chainId).synthesis

        return Synthesis__factory.connect(address, this.getProvider(chainId))
    }

    private portal(chainId: ChainId): Portal {
        const address = this.chainConfig(chainId).portal

        return Portal__factory.connect(address, this.getProvider(chainId))
    }

    private bridge(chainId: ChainId): Bridge {
        const address = this.chainConfig(chainId).bridge

        return Bridge__factory.connect(address, this.getProvider(chainId))
    }

    private metaRouter(chainId: ChainId): MetaRouter {
        const address = this.chainConfig(chainId).metaRouter

        return MetaRouter__factory.connect(address, this.getProvider(chainId))
    }

    public omniPool(config: OmniPoolConfig): OmniPool {
        const { address, chainId } = config

        return OmniPool__factory.connect(address, this.getProvider(chainId))
    }
}
