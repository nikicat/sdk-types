import { z } from 'zod'

import { chainAddressOf, type EvmAddress, evmAddressSchema, type EvmAddressText } from '../../../addresses'
import type { ChainId } from '../../../constants'
import type { TokenConstructor } from '../../../entities'
import { type Fields, unique } from '../../../utils'
import {
    chainIdSchema,
    type Config,
    type OmniPoolConfig,
    type OmniPoolConfigOf,
    omniPoolConfigSchema,
} from '../../types'

/**
 * A token's number in its deployment. The config's real tokens come first, then the data's synthetics (README,
 * "Deployments and chains").
 */
export const tokenIdSchema = z.number().int().nonnegative().brand<'TokenId'>()
export type TokenId = z.infer<typeof tokenIdSchema>

/** An omni pool's id in a deployment: its position in the data. */
export const omniPoolIdSchema = z.number().int().nonnegative().brand<'OmniPoolId'>()
export type OmniPoolId = z.infer<typeof omniPoolIdSchema>

/**
 * A token's index in an omni pool contract, as its swap and `indexToAsset` take it. Not a position in a list: the
 * indexes have gaps where a token left the pool. Get one from the pool (`OmniPool.indexOf`).
 */
export const omniPoolTokenIndexSchema = z.number().int().nonnegative().brand<'OmniPoolTokenIndex'>()
export type OmniPoolTokenIndex = z.infer<typeof omniPoolTokenIndexSchema>

/** @deprecated A deployment's ids are TokenId and OmniPoolId. */
export type Id = number

/** A real token of a deployment, named by its chain and address, with whether the deployment deprecates it. */
export type RealTokenReference = {
    chainId: ChainId
    address: EvmAddress
    deprecated: boolean
}

/**
 * Returns the config's real tokens in the order of their ids: each chain's `stables`, then the BTC configs' tokens
 * (README, "Deployments and chains").
 */
export function realTokenReferences(config: Config): RealTokenReference[] {
    return [
        ...config.chains.flatMap((chain) =>
            chain.stables.map(({ address, deprecated = false }) => ({ chainId: chain.id, address, deprecated }))
        ),
        ...config.btcConfigs.map(({ btc }) => ({ chainId: btc.chainId, address: btc.address, deprecated: false })),
    ]
}

/** A token of a deployment as the Deployment builds it (`DeployedToken.info`). */
export type TokenInfo = TokenConstructor & {
    id: TokenId
    originalId?: TokenId
}

/**
 * A synthetic token as the config cache holds it, with what the builder reads on chain (README, "Deployments and
 * chains").
 */
export type SyntheticTokenEntryOf<A extends EvmAddressText> = {
    chainId: ChainId
    address: A
    name?: string
    symbol?: string
    chainFromId: ChainId
    /**
     * The original's address, and its own chainFromId when it is a synthetic too: a chain can hold a real token and a
     * synthetic at one address, such as SIS on BSC.
     */
    original: { address: A; chainFromId?: ChainId }
}
export type SyntheticTokenEntry = SyntheticTokenEntryOf<EvmAddress>
export type SyntheticTokenEntryInput = SyntheticTokenEntryOf<EvmAddressText>

const syntheticTokenEntrySchema = z.object({
    chainId: chainIdSchema,
    address: evmAddressSchema,
    name: z.string().optional(),
    symbol: z.string().optional(),
    chainFromId: chainIdSchema,
    original: z.object({ address: evmAddressSchema, chainFromId: chainIdSchema.optional() }),
} satisfies Fields<SyntheticTokenEntry>) satisfies z.ZodType<SyntheticTokenEntry, SyntheticTokenEntryInput>

// The data as written has a plain number where the parsed data has an OmniPoolTokenIndex.
type OmniPoolTokenIndexOf<A extends EvmAddressText> = A extends EvmAddress ? OmniPoolTokenIndex : number

/** A token in an omni pool of a deployment's data, named by its address on the pool's chain. */
export type OmniPoolTokenEntryOf<A extends EvmAddressText> = {
    index: OmniPoolTokenIndexOf<A>
    address: A
}
export type OmniPoolTokenEntry = OmniPoolTokenEntryOf<EvmAddress>
export type OmniPoolTokenEntryInput = OmniPoolTokenEntryOf<EvmAddressText>

/** An omni pool in a deployment's data. */
export type OmniPoolEntryOf<A extends EvmAddressText> = OmniPoolConfigOf<A> & {
    tokens: OmniPoolTokenEntryOf<A>[]
}
export type OmniPoolEntry = OmniPoolEntryOf<EvmAddress>
export type OmniPoolEntryInput = OmniPoolEntryOf<EvmAddressText>

const omniPoolEntrySchema = omniPoolConfigSchema.extend({
    tokens: z
        .array(
            z.object({
                index: omniPoolTokenIndexSchema,
                address: evmAddressSchema,
            } satisfies Fields<OmniPoolTokenEntry>) satisfies z.ZodType<OmniPoolTokenEntry, OmniPoolTokenEntryInput>
        )
        .refine((tokens) => unique(tokens.map((token) => token.address)), 'unique token addresses'),
}) satisfies z.ZodType<OmniPoolEntry, OmniPoolEntryInput>

/** A token in an omni pool, as the Deployment builds it (`OmniPool.info`). */
export type OmniPoolToken = {
    index: OmniPoolTokenIndex
    tokenId: TokenId
}

/** An omni pool, as the Deployment builds it (`OmniPool.info`), with its tokens by id. */
export type OmniPoolInfo = OmniPoolConfig & {
    id: OmniPoolId
    tokens: OmniPoolToken[]
}

/**
 * A deployment's config cache data. It keeps only what its builder learns on chain (README, "Deployments and
 * chains").
 */
export type ConfigCacheDataOf<A extends EvmAddressText> = {
    tokens: SyntheticTokenEntryOf<A>[]
    omniPools: OmniPoolEntryOf<A>[]
}
export type ConfigCacheData = ConfigCacheDataOf<EvmAddress>
export type ConfigCacheDataInput = ConfigCacheDataOf<EvmAddressText>

export const configCacheDataSchema = z.object({
    tokens: z.array(syntheticTokenEntrySchema),
    omniPools: z.array(omniPoolEntrySchema).refine((pools) => unique(pools.map(chainAddressOf)), 'unique omni pools'),
} satisfies Fields<ConfigCacheData>) satisfies z.ZodType<ConfigCacheData, ConfigCacheDataInput>

/**
 * Returns a deployment's config cache data parsed from `json`. Errors with a ZodError that lists each issue with its
 * path. A Deployment built of the data errors on a reference to a token that the deployment does not have.
 */
export function parseConfigCacheData(json: unknown): ConfigCacheData {
    return configCacheDataSchema.parse(json)
}
