import { ZodError } from 'zod'

import type { ChainId } from '../constants'
import { Chain, Token, TokenAmount } from '../entities'
import { chainAddressOf } from '../addresses'
import { SdkError } from '../errors'
import { buildInDependencyOrder, chainEntries } from '../utils'
import { type ConfigName, parseConfigName, shippedConfigs } from './config'
import betaCache from './config/cache/beta.json' with { type: 'json' }
import devCache from './config/cache/dev.json' with { type: 'json' }
import mainnetCache from './config/cache/mainnet.json' with { type: 'json' }
import testnetCache from './config/cache/testnet.json' with { type: 'json' }
import {
    type Id,
    type OmniPoolEntry,
    omniPoolIdSchema,
    type OmniPoolInfo,
    parseConfigCacheData,
    type RealTokenReference,
    realTokenReferences,
    type SyntheticTokenEntry,
    type TokenId,
    tokenIdSchema,
    type TokenInfo,
} from './config/cache/types'
import { DeployedToken, OmniPool, SyntheticToken } from './deployedToken'
import {
    type ChainConfig,
    type Config,
    type ConfigCacheData,
    type ConfigCacheDataInput,
    type ConfigInput,
    configSchema,
    type EvmAddress,
    parseEvmAddress,
    knownTokenDataAt,
    type OmniPoolConfig,
    type OmniPoolConfigInput,
    type TokenAddress,
} from './types'

let setTokens: (chain: DeployedChain, tokens: DeployedToken[]) => void

/**
 * A chain with one deployment's setup on it. It does not refer back to its deployment (svc-symbiosis-api task rdyrn,
 * State).
 */
export class DeployedChain extends Chain {
    /**
     * @internal Built by its Deployment, which gives the chain its tokens. Errors when the config holds another chain's
     * data, or refers to a token that the chain's data does not list or names by another symbol.
     */
    public constructor(public readonly config: ChainConfig) {
        if (config.id !== config.chain.id) {
            throw new SdkError(`chain config ${config.id} holds the data of chain ${config.chain.id}`)
        }
        super(config.chain)
        for (const reference of config.stables) checkSymbol(this, 'stables', reference)
    }

    #tokens: DeployedToken[] = []
    // By address. Some addresses have several tokens, one per chainFromId, and the config cache lists a few tokens
    // twice. A lookup gives the first (svc-symbiosis-api task rdyrn, State).
    #tokensByAddress = new Map<TokenAddress, DeployedToken[]>()

    static {
        setTokens = (chain, tokens) => {
            chain.#tokens = tokens
            chain.#tokensByAddress = Map.groupBy(tokens, (token) => token.address)
        }
    }

    /** Returns the deployment's tokens on this chain, in the order of their ids. */
    public tokens(): DeployedToken[] {
        return [...this.#tokens]
    }

    /**
     * Returns the chain's token with the address and chainFromId of the given token. Deployment.token also falls back to
     * the wrapped gas token.
     */
    public deployedToken(token: Token): DeployedToken | undefined {
        return this.#tokensByAddress.get(token.address)?.find((other) => other.chainFromId === token.chainFromId)
    }
}

/**
 * A token on one of a deployment's chains, so `token.chain.config` holds the deployment's setup there. Unlike a
 * DeployedToken, it need not be one of the deployment's tokens.
 */
export type TokenOnDeployedChain = Token<DeployedChain>

/** An amount of a token on one of a deployment's chains. */
export type AmountOnDeployedChain = TokenAmount<TokenOnDeployedChain>

/**
 * One Symbiosis deployment's chains, tokens and omni pools as objects. The deployment's data stays plain, and the
 * objects are built from it (svc-symbiosis-api task rdyrn, Decisions; README, "Deployments and chains").
 */
export class Deployment {
    private readonly chainsById: Map<ChainId, DeployedChain>
    readonly #tokens: DeployedToken[]
    readonly #pools: OmniPool[]

    /** The config, parsed (README, "Addresses"). */
    public readonly config: Config
    /** The config cache data, parsed (README, "Addresses"). */
    public readonly cacheData: ConfigCacheData

    /**
     * Errors with a ZodError, with the issue's path, when the config or the cache data does not parse, or the cache
     * data names a token that the deployment does not have. Errors with an SdkError on the other checks, such as a
     * token on a chain that the config lacks or a token that trades in two pools (README, "Upgrading from 0.0.x").
     */
    public constructor(config: ConfigInput, cacheData: ConfigCacheDataInput) {
        this.config = configSchema.parse(config)
        this.cacheData = parseConfigCacheData(cacheData)
        this.chainsById = new Map(
            this.config.chains.map((chainConfig) => [chainConfig.id, new DeployedChain(chainConfig)])
        )
        this.#tokens = this.buildTokens(this.cacheData)
        for (const { btc } of this.config.btcConfigs) checkSymbol(this.chain(btc.chainId), 'btcConfigs', btc)
        this.setChainTokens()
        this.#pools = this.buildPools(this.cacheData.omniPools)
        this.checkConfigPools()
        this.checkOnePoolPerToken()
    }

    // Returns the deployment's tokens in the order of their ids (README, "Deployments and chains").
    private buildTokens(data: ConfigCacheData): DeployedToken[] {
        const reals = realTokenReferences(this.config).map((reference, id): RealTokenSource => {
            const chain = this.configuredChain(`Token ${reference.address}`, reference.chainId)
            return { chain, info: realTokenInfo(chain, reference, tokenIdSchema.parse(id)) }
        })
        const keys = [...reals.map((real) => real.info), ...data.tokens]
        const synthetics = data.tokens.map((entry, i): SyntheticTokenSource => {
            const { address, chainFromId } = entry.original
            const originalId = keys.findIndex(
                (key) => key.chainId === entry.chainFromId && key.address === address && key.chainFromId === chainFromId
            )
            if (originalId === -1) {
                referenceError(
                    ['tokens', i, 'original'],
                    `Synthetic ${entry.address} names an original the deployment does not have`
                )
            }
            return {
                chain: this.configuredChain(`Token ${entry.address}`, entry.chainId),
                entry,
                id: tokenIdSchema.parse(reals.length + i),
                originalId: tokenIdSchema.parse(originalId),
            }
        })
        const sources: TokenSource[] = [...reals, ...synthetics]
        return buildInDependencyOrder(
            sources,
            (source, valueOf) => {
                if ('info' in source) return new DeployedToken(source.chain, source.info)
                const original = valueOf(sources[source.originalId])
                const info = syntheticTokenInfo(source.chain, source.entry, source.id, original.info)
                return new SyntheticToken(source.chain, info, original)
            },
            (source) => {
                const { address } = 'info' in source ? source.info : source.entry
                throw new SdkError(`The originals of token ${address} on chain ${source.chain.id} form a loop`)
            }
        )
    }

    private setChainTokens(): void {
        const tokensOfChain = Map.groupBy(this.#tokens, (token) => token.chainId)
        for (const chain of this.chainsById.values()) setTokens(chain, tokensOfChain.get(chain.id) ?? [])
    }

    // Returns the deployment's omni pools. A pool's token is the first of the deployment's tokens at its address on
    // the pool's chain, as DeployedChain finds a token.
    private buildPools(entries: OmniPoolEntry[]): OmniPool[] {
        return entries.map(({ tokens: poolTokens, ...poolConfig }, i) => {
            const chain = this.configuredChain(`Omni pool ${poolConfig.address}`, poolConfig.chainId)
            const members = poolTokens.map(({ index, address }, j) => {
                const token = this.#tokens.find(
                    (candidate) => candidate.chainId === poolConfig.chainId && candidate.address === address
                )
                if (!token) {
                    referenceError(
                        ['omniPools', i, 'tokens', j, 'address'],
                        `Omni pool ${poolConfig.address} lists a token the deployment does not have`
                    )
                }
                return { index, token }
            })
            return new OmniPool(chain, poolConfig, omniPoolIdSchema.parse(i), members)
        })
    }

    private configuredChain(what: string, chainId: ChainId): DeployedChain {
        const chain = this.findChain(chainId)
        if (!chain) throw new SdkError(`${what} is on chain ${chainId}, which the deployment has no config for`)
        return chain
    }

    // A config that lists pools lists the data's, in their order. Otherwise the data is stale (svc-symbiosis-api task
    // rdyrn, State).
    private checkConfigPools(): void {
        const configured = this.config.omniPools
        if (configured.length === 0) return
        const same =
            configured.length === this.#pools.length && configured.every((config, i) => this.#pools[i].is(config))
        if (!same) {
            const list = (pools: OmniPoolConfig[]) => pools.map(chainAddressOf).join(', ')
            throw new SdkError(
                `The config's omni pools (${list(configured)}) are not the data's (${list(this.#pools)})`
            )
        }
    }

    // A token trades in one pool at most, which omniPoolOf relies on.
    private checkOnePoolPerToken(): void {
        for (const token of this.#tokens) {
            const pools = this.#pools.filter((pool) => pool.trades(token))
            if (pools.length > 1) {
                const addresses = pools.map((pool) => pool.address).join(', ')
                throw new SdkError(`Token ${token.address} on chain ${token.chainId} trades in omni pools ${addresses}`)
            }
        }
    }

    /** Returns the shipped deployment with the given name. Errors when the name is not a shipped deployment's. */
    public static named(name: ConfigName): Deployment {
        return shipped[parseConfigName(name)]
    }

    /** Errors when the deployment has no such chain. */
    public chain(chainId: ChainId): DeployedChain {
        const chain = this.findChain(chainId)
        if (!chain) throw new SdkError(`The deployment has no chain ${chainId}`)
        return chain
    }

    public findChain(chainId: ChainId): DeployedChain | undefined {
        return this.chainsById.get(chainId)
    }

    public chains(): DeployedChain[] {
        return [...this.chainsById.values()]
    }

    /** Returns the deployment's tokens, in the order of their ids (README, "Deployments and chains"). */
    public tokens(): DeployedToken[] {
        return [...this.#tokens]
    }

    /**
     * Returns the deployment's token with the chain, address and chainFromId of the given token. For a gas token that
     * the data does not list, returns the chain's wrapped gas token.
     */
    public token(token: Token): DeployedToken | undefined {
        const chain = this.findChain(token.chainId)
        return chain?.deployedToken(token) ?? chain?.deployedToken(token.wrapped)
    }

    /** The deployment's omni pools, in the order of its data. */
    public omniPools(): OmniPool[] {
        return [...this.#pools]
    }

    /** Returns the omni pool that the token trades in (see OmniPool.trades). */
    public omniPoolOf(token: DeployedToken): OmniPool | undefined {
        return this.#pools.find((pool) => pool.trades(token))
    }

    /** Returns the pool with the chain and address of the given config. Errors when the deployment has no such pool. */
    public omniPool(config: OmniPoolConfig): OmniPool {
        const pool = this.findOmniPool(config)
        if (!pool) throw new SdkError(`The deployment has no omni pool ${chainAddressOf(config)}`)
        return pool
    }

    public findOmniPool(config: OmniPoolConfig): OmniPool | undefined {
        return this.#pools.find((pool) => pool.is(config))
    }
}

// A JSON import types its addresses as plain strings, which the Deployment parses.
const shipped: Record<ConfigName, Deployment> = {
    mainnet: new Deployment(shippedConfigs.mainnet, mainnetCache as ConfigCacheDataInput),
    beta: new Deployment(shippedConfigs.beta, betaCache as ConfigCacheDataInput),
    testnet: new Deployment(shippedConfigs.testnet, testnetCache as ConfigCacheDataInput),
    dev: new Deployment(shippedConfigs.dev, devCache as ConfigCacheDataInput),
}

/**
 * Returns a table by chain id of the values that `pick` gives for the shipped deployments' chain configs. Where several
 * deployments give a value for a chain, the table holds mainnet's.
 */
export function shippedChainTable<V>(pick: (chainConfig: ChainConfig) => V | undefined): Partial<Record<ChainId, V>> {
    // A later deployment's value replaces an earlier one's, so mainnet's wins.
    const precedence: ConfigName[] = ['dev', 'testnet', 'beta', 'mainnet']
    return Object.fromEntries(
        chainEntries(
            precedence.flatMap((name) => shipped[name].config.chains),
            pick
        )
    )
}

// A deployment's token before it is built: a real token with its info, or a synthetic with its original's id.
type TokenSource = RealTokenSource | SyntheticTokenSource
type RealTokenSource = { chain: DeployedChain; info: TokenInfo }
type SyntheticTokenSource = { chain: DeployedChain; entry: SyntheticTokenEntry; id: TokenId; originalId: TokenId }

// Returns a real token's info: its chain's metadata, and whether the deployment deprecates it.
function realTokenInfo(chain: DeployedChain, reference: RealTokenReference, id: TokenId): TokenInfo {
    const data = knownTokenDataAt(chain.data, reference.address)
    if (!data) throw new SdkError(`Token ${reference.address} on chain ${chain.id} is not one of the chain's tokens`)
    return { ...data, chainId: chain.id, id, deprecated: reference.deprecated }
}

// Returns a synthetic's info. Its name and symbol are its own, and its deprecation is its original's. Its decimals,
// icons and attributes come from its chain's data when that lists it (symBTC on Ethereum), else from its original.
function syntheticTokenInfo(
    chain: DeployedChain,
    entry: SyntheticTokenEntry,
    id: TokenId,
    original: TokenInfo
): TokenInfo {
    const { decimals, icons, attributes } = knownTokenDataAt(chain.data, entry.address) ?? original
    return {
        chainId: entry.chainId,
        address: entry.address,
        name: entry.name,
        symbol: entry.symbol,
        chainFromId: entry.chainFromId,
        decimals,
        icons,
        attributes,
        deprecated: original.deprecated,
        id,
        originalId: original.id,
    }
}

// Errors as the parse of the config cache data does, with the path of the reference that names nothing.
function referenceError(path: (string | number)[], message: string): never {
    throw new ZodError([{ code: 'custom', path, message, input: undefined }])
}

// Errors when the chain's data names the referenced token by another symbol than the config does.
function checkSymbol(chain: Chain, field: string, { address, symbol }: { address: EvmAddress; symbol: string }): void {
    const listed = chain.token(address).symbol
    if (listed !== symbol) {
        throw new SdkError(`chain ${chain.id}: ${field} name ${address} ${symbol}, but its data names it ${listed}`)
    }
}

/**
 * @internal Returns the pool config with its address parsed, for the deprecated ConfigCache and Symbiosis, which find a
 * pool by its address in any case (README, "Upgrading from 0.0.x").
 */
export function parsedPoolConfig(config: OmniPoolConfigInput): OmniPoolConfig {
    return { ...config, address: parseEvmAddress(config.address), oracle: parseEvmAddress(config.oracle) }
}

/**
 * @deprecated Use a Deployment instead: `Deployment.named('mainnet').token(token)?.syntheticOn(chainId)`,
 * `omniPool.tokens`.
 */
export class ConfigCache {
    private readonly deployment: Deployment

    public constructor(name: ConfigName)
    public constructor(deployment: Deployment)
    /** Builds `new Deployment(config, data)`, and errors as it does. */
    public constructor(data: ConfigCacheData, config: ConfigInput)
    public constructor(source: ConfigName | Deployment | ConfigCacheData, config?: ConfigInput) {
        if (source instanceof Deployment) this.deployment = source
        else if (typeof source === 'string') this.deployment = Deployment.named(source)
        else if (config) this.deployment = new Deployment(config, source)
        else throw new SdkError('ConfigCache needs the config of its data: new ConfigCache(data, config)')
    }

    public tokens(): Token[] {
        return this.deployment.tokens()
    }

    /**
     * Returns the original of a synthetic when the original is on the given chain. For any other token, returns its
     * synthetic on the given chain. Errors when the deployment does not have the token.
     */
    public getRepresentation(token: Token, chainId: ChainId): Token | undefined {
        const deployed = this.requireToken(token.wrapped)
        if (deployed instanceof SyntheticToken) {
            return deployed.original.chainId === chainId ? deployed.original : undefined
        }
        return deployed.syntheticOn(chainId)
    }

    public getOmniPoolByConfig(omniPoolConfig: OmniPoolConfigInput): OmniPoolInfo | undefined {
        return this.deployment.findOmniPool(parsedPoolConfig(omniPoolConfig))?.info
    }

    public getOmniPoolById(id: Id): OmniPoolInfo | undefined {
        return this.deployment.omniPools().find((pool) => pool.info.id === id)?.info
    }

    /**
     * Returns the omni pool that the token's wrapped form trades in (see OmniPool.trades). Errors when the deployment
     * does not have the token.
     */
    public getOmniPoolByToken(token: Token): OmniPoolInfo | undefined {
        return this.deployment.omniPoolOf(this.requireToken(token.wrapped))?.info
    }

    public getOmniPoolTokenIndex(omniPoolConfig: OmniPoolConfigInput, token: Token): number {
        return this.deployment.omniPool(parsedPoolConfig(omniPoolConfig)).indexOf(this.requireToken(token))
    }

    public getOmniPoolTokens(omniPoolConfig: OmniPoolConfigInput): Token[] {
        return this.deployment.omniPool(parsedPoolConfig(omniPoolConfig)).tokens
    }

    public getTokenInfoById(id: Id): TokenInfo {
        const token = this.deployment.tokens().find((candidate) => candidate.info.id === id)
        if (!token) throw new SdkError(`Can't get tokenInfo for id ${id}`)
        return token.info
    }

    // Returns the deployment's token with the chain, address and chainFromId of the given token. Unlike
    // Deployment.token, it does not fall back to the wrapped gas token.
    private requireToken(token: Token): DeployedToken {
        const found = this.deployment.findChain(token.chainId)?.deployedToken(token)
        if (!found) throw new SdkError(`Can't get tokenInfo by token ${token.address} ${token.chainId}`)
        return found
    }
}
