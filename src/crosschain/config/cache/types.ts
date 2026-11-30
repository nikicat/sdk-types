import { z } from 'zod'

import { type EvmAddress, evmAddressSchema } from '../../../addresses'
import type { ChainId } from '../../../constants'
import type { TokenConstructor } from '../../../entities'
import { chainIdSchema, type OmniPoolConfig, omniPoolConfigSchema } from '../../types'

// The config cache keeps only what the builder learns on chain: the synthetics and the omni pools' tokens. A real
// token is its config's (`ChainConfig.stables`), and its metadata its chain's (README, "Deployments and chains").
// The parse checksums EVM addresses, so the objects compare them exactly (svc-symbiosis-api task rdyrn, State).

// A schema for each field of T. An object schema whose shape `satisfies` it reads all of T's fields and no others, so a
// field added to T does not compile until the schema reads it too.
type Shape<T> = { [K in keyof T]-?: z.core.$ZodType<T[K]> }

/**
 * A token's id in a deployment, given in the order its Deployment builds the tokens. The objects refer to each other
 * directly (svc-symbiosis-api task rdyrn, State).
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

/** @deprecated The data's ids are TokenId and OmniPoolId. */
export type Id = number

/** A token of a deployment, as the Deployment builds it: its metadata, its id and, for a synthetic, its original. */
export type TokenInfo = TokenConstructor & {
    id: TokenId
    originalId?: TokenId
}

/**
 * A synthetic token in a deployment's data: what the builder reads on chain. Its decimals, icons, attributes and
 * deprecation are its original's, which is on `chainFromId`.
 */
export type SyntheticTokenEntry = {
    chainId: ChainId
    address: EvmAddress
    name?: string
    symbol?: string
    chainFromId: ChainId
    /**
     * The original's address, and its own chainFromId when it is a synthetic too: a chain can hold a real token and a
     * synthetic at one address, such as SIS on BSC.
     */
    original: { address: EvmAddress; chainFromId?: ChainId }
}

const syntheticTokenEntrySchema = z.object({
    chainId: chainIdSchema,
    address: evmAddressSchema,
    name: z.string().optional(),
    symbol: z.string().optional(),
    chainFromId: chainIdSchema,
    original: z.object({ address: evmAddressSchema, chainFromId: chainIdSchema.optional() }),
} satisfies Shape<SyntheticTokenEntry>)

/** A token in an omni pool of a deployment's data, named by its address on the pool's chain. */
export type OmniPoolTokenEntry = {
    index: OmniPoolTokenIndex
    address: EvmAddress
}

/** An omni pool in a deployment's data. */
export type OmniPoolEntry = OmniPoolConfig & {
    tokens: OmniPoolTokenEntry[]
}

const omniPoolEntrySchema = omniPoolConfigSchema.extend({
    tokens: z
        .array(
            z.object({ index: omniPoolTokenIndexSchema, address: evmAddressSchema } satisfies Shape<OmniPoolTokenEntry>)
        )
        .refine((tokens) => unique(tokens.map((token) => token.address)), 'unique token addresses'),
}) satisfies z.ZodType<OmniPoolEntry>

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

/** A deployment's config cache data: its synthetics and its omni pools. */
export type ConfigCacheData = {
    tokens: SyntheticTokenEntry[]
    omniPools: OmniPoolEntry[]
}

export const configCacheDataSchema = z.object({
    tokens: z.array(syntheticTokenEntrySchema),
    omniPools: z.array(omniPoolEntrySchema),
} satisfies Shape<ConfigCacheData>)

function unique(values: unknown[]): boolean {
    return new Set(values).size === values.length
}

/**
 * Reads a deployment's config cache data from JSON. Errors listing what does not match. Its references to tokens are
 * checked when a Deployment is built of it.
 */
export function parseConfigCacheData(json: unknown): ConfigCacheData {
    return configCacheDataSchema.parse(json)
}
