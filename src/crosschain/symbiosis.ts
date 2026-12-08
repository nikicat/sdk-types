import type { EvmAddress } from '../addresses'
import type { ChainId } from '../constants'
import type { Chain, Token } from '../entities'
import { NoTransitTokenError, SdkError } from '../errors'
import { formatBytes32String } from '@ethersproject/strings'
import { Cache } from './cache'
import { CHAIN_DATA } from './chainData'
import type { ConfigName } from './config'
import { ConfigCache, Deployment, parsedPoolConfig } from './deployment'
import type { OmniPool } from './deployedToken'
import type { Id, OmniPoolInfo, TokenInfo } from './config/cache/types'
import type { ChainConfig, Config, ConfigInput, OmniPoolConfigInput, OverrideConfig } from './types'

export type TransitCombination = { transitTokenIn: Token; transitTokenOut: Token }

/**
 * @deprecated Use a Deployment instead: `Deployment.named(configName)`, or `new Deployment(config, cacheData)` for a
 * config of one's own (README, "Deployments and chains (0.1.0)").
 */
export class Symbiosis {
    public readonly configName: ConfigName
    public readonly cache: Cache
    public readonly configCache: ConfigCache
    public readonly clientId: string
    public readonly deployment: Deployment

    public constructor(configName: ConfigName, clientId: string, overrideConfig?: OverrideConfig) {
        this.configName = configName
        let config: ConfigInput
        if (overrideConfig?.config) {
            config = overrideConfig.config
        } else {
            config = structuredClone(Deployment.named(configName).config)

            if (overrideConfig?.chains) {
                const { chains: overrideChains } = overrideConfig
                config.chains = config.chains.map((chainConfig) => {
                    const found = overrideChains.find((i) => i.id === chainConfig.id)
                    if (found) {
                        chainConfig.rpc = found.rpc
                        chainConfig.headers = found.headers
                        if (found.spareRpcs) {
                            chainConfig.spareRpcs = found.spareRpcs
                        }
                    }
                    return chainConfig
                })
            }
            if (overrideConfig?.limits) config.limits = overrideConfig.limits
            if (overrideConfig?.advisor) config.advisor = overrideConfig.advisor
            if (overrideConfig?.solver) config.solver = overrideConfig.solver
            if (overrideConfig?.perpbot) config.perpbot = overrideConfig.perpbot
            if (overrideConfig?.btcConfigs) config.btcConfigs = overrideConfig.btcConfigs
        }

        this.cache = overrideConfig?.cache || new Cache()
        this.deployment = new Deployment(config, overrideConfig?.configCache ?? Deployment.named(configName).cacheData)
        this.configCache = new ConfigCache(this.deployment)
        this.clientId = formatBytes32String(clientId)
    }

    public get config(): Config {
        return this.deployment.config
    }

    public getBtcConfig(btc: Token) {
        const config = this.config.btcConfigs.find(
            (btcConfig) => btcConfig.btc.chainId === btc.chainId && btcConfig.btc.address === btc.address
        )
        if (!config) {
            throw new SdkError('BTC config not found')
        }
        return config
    }

    /**
     * Returns the deployment's chains in the order of CHAIN_DATA, followed by any chain that CHAIN_DATA does not list.
     */
    public chains(): Chain[] {
        const listed = CHAIN_DATA.flatMap((data) => this.deployment.findChain(data.id) ?? [])
        const seen = new Set<Chain>(listed)
        return [...listed, ...this.deployment.chains().filter((chain) => !seen.has(chain))]
    }

    public chainConfig(chainId: ChainId): ChainConfig {
        return this.deployment.chain(chainId).config
    }

    public dexFee(chainId: ChainId): number {
        return this.chainConfig(chainId).dexFee
    }

    public filterBlockOffset(chainId: ChainId): number {
        return this.chainConfig(chainId).filterBlockOffset
    }

    public tokens(): Token[] {
        return this.configCache.tokens()
    }

    public findToken(address: string, chainId: ChainId, chainFromId?: ChainId): Token | undefined {
        return this.tokens().find(
            (token) =>
                token.chainId === chainId &&
                token.address.toLowerCase() === address.toLowerCase() &&
                (chainFromId === undefined || token.chainFromId === chainFromId)
        )
    }

    public getRepresentation(token: Token, chainId: ChainId): Token | undefined {
        return this.configCache.getRepresentation(token, chainId)
    }

    public getOmniPoolByConfig(config: OmniPoolConfigInput): OmniPoolInfo | undefined {
        return this.configCache.getOmniPoolByConfig(config)
    }

    public getOmniPoolByToken(token: Token): OmniPoolInfo | undefined {
        return this.configCache.getOmniPoolByToken(token)
    }

    public getOmniPoolTokens(omniPoolConfig: OmniPoolConfigInput): Token[] {
        return this.configCache.getOmniPoolTokens(omniPoolConfig)
    }

    public getOmniPoolTokenIndex(omniPoolConfig: OmniPoolConfigInput, token: Token): number {
        return this.configCache.getOmniPoolTokenIndex(omniPoolConfig, token)
    }

    public getTokenInfoById(tokenId: Id): TokenInfo {
        return this.configCache.getTokenInfoById(tokenId)
    }

    /**
     * Returns the tokens that can transit into the pool from the given chain, as `OmniPool.transitTokens` does, in the
     * order of the chain's tokens. Errors with NoTransitTokenError when the deployment has no such pool.
     */
    public transitTokens(chainId: ChainId, omniPoolConfig: OmniPoolConfigInput): Token[] {
        const transit = new Set<Token>(transitPool(this.deployment, omniPoolConfig).transitTokens(chainId))
        return transitableTokens(this.deployment, chainId).filter((token) => transit.has(token))
    }

    /**
     * Returns the first of `transitTokens`, except on the pool's own chain. There it returns the chain's first token
     * that can transit, whatever pool that token trades in, as 0.0.69 did and `OmniPool.transitToken(chainId)` does
     * not. Errors with NoTransitTokenError when the deployment has no such pool or no such token.
     */
    public transitToken(chainId: ChainId, omniPoolConfig: OmniPoolConfigInput): Token {
        const pool = transitPool(this.deployment, omniPoolConfig)
        const tokens =
            chainId === pool.chainId ? transitableTokens(this.deployment, chainId) : this.transitTokens(chainId, pool)
        if (tokens.length === 0) {
            throw new NoTransitTokenError(`Cannot find transitToken for chain ${chainId}. Pool: ${pool.address}`)
        }
        return tokens[0]
    }

    public getTransitCombinations({
        poolConfig,
        tokenIn,
        tokenOut,
        disableSrcChainRouting,
        disableDstChainRouting,
    }: {
        poolConfig: OmniPoolConfigInput
        tokenIn: Token
        tokenOut: Token
        disableSrcChainRouting?: boolean
        disableDstChainRouting?: boolean
    }): TransitCombination[] {
        const ins = this.transitTokens(tokenIn.chainId, poolConfig)
        const outs = this.transitTokens(tokenOut.chainId, poolConfig)
        return ins.flatMap((transitTokenIn) =>
            outs
                .filter(
                    (transitTokenOut) =>
                        !transitTokenIn.equals(transitTokenOut) &&
                        (!disableSrcChainRouting || transitTokenIn.equals(tokenIn.wrapped)) &&
                        (!disableDstChainRouting || transitTokenOut.equals(tokenOut.wrapped))
                )
                .map((transitTokenOut) => ({ transitTokenIn, transitTokenOut }))
        )
    }

    getRevertableAddress(chainId: ChainId): EvmAddress {
        return this.config.revertableAddress[chainId] ?? this.config.revertableAddress.default
    }
}

// The helpers are not members, so that a 0.0.x consumer can extend a Symbiosis with Object.assign under any name.

function transitPool(deployment: Deployment, config: OmniPoolConfigInput): OmniPool {
    const pool = deployment.findOmniPool(parsedPoolConfig(config))
    if (!pool) throw new NoTransitTokenError(`Cannot find omniPool ${config.address} on chain ${config.chainId}`)
    return pool
}

function transitableTokens(deployment: Deployment, chainId: ChainId): Token[] {
    const tokens = deployment.findChain(chainId)?.tokens() ?? []
    return tokens.filter((token) => token.canTransit)
}
