import { getAddress } from '@ethersproject/address'
import { isHexString } from '@ethersproject/bytes'
import { keccak256 } from '@ethersproject/keccak256'
import { toUtf8Bytes } from '@ethersproject/strings'
import { z } from 'zod'

import type { ChainId } from './constants'
import type { TokenAddress } from './crosschain/types'
import { InputError } from './errors'
import { memoize } from './utils'

declare const brand: unique symbol
/** A `T` that only this module's parsers make (README, "Addresses"). */
type Brand<T, B extends string> = T & { readonly [brand]: B }

/** An EVM address as data writes it, not yet parsed. */
export type EvmAddressText = `0x${string}`

/** An EVM address of 20 bytes in EIP-55 form. */
export type EvmAddress = Brand<EvmAddressText, 'evm'>

/**
 * Returns the EIP-55 form of an address given all in lowercase or all in uppercase, with a valid EIP-55 checksum, or
 * with a valid EIP-1191 checksum for `eip1191ChainId` when that is given. Errors with InputError when the address is
 * in none of these forms.
 */
export function parseEvmAddress(address: string, eip1191ChainId?: ChainId): EvmAddress {
    const parsed = evmAddressOf(address, eip1191ChainId)
    if (!parsed) throw new InputError(notAnAddress(address))
    return parsed
}

// parseEvmAddress's result, or undefined where it errors.
function evmAddressOf(address: string, eip1191ChainId?: ChainId): EvmAddress | undefined {
    const input =
        eip1191ChainId !== undefined && hasEip1191Checksum(address, eip1191ChainId) ? address.toLowerCase() : address
    try {
        // getAddress gives an EIP-55 0x address or throws, but types it as a string.
        return getAddress(input) as EvmAddress
    } catch {
        return undefined
    }
}

const notAnAddress = (address: string) => `${address} is not a valid address.`

/**
 * Returns the address in EIP-55 form, or the empty address unchanged. Errors with InputError when the address is
 * neither.
 */
export function validateAndParseAddress(address: string): TokenAddress {
    return address === '' ? address : parseEvmAddress(address)
}

/** An address on its chain, written as `chainId:address`, for a Map key or an error message. */
export type ChainAddress = `${ChainId}:${EvmAddress}`

export function chainAddressOf({ chainId, address }: { chainId: ChainId; address: EvmAddress }): ChainAddress {
    return `${chainId}:${address}`
}

/** The parsed zero address, for comparing with addresses in data (README, "Addresses"). */
export const ZeroEvmAddress = parseEvmAddress('0x0000000000000000000000000000000000000000')

/** Checks whether the address has a valid EIP-1191 checksum for the chain id. */
function hasEip1191Checksum(address: string, chainId: ChainId): boolean {
    return isHexString(address, 20) && eip1191Spelling(address, chainId) === address
}

/**
 * Checks whether the text has a valid EIP-55 checksum, or a valid EIP-1191 checksum for `eip1191ChainId` when that is
 * given. The given `parsed` is the text's EIP-55 form.
 */
function hasChecksum(text: string, parsed: EvmAddress, eip1191ChainId?: ChainId): boolean {
    return text === parsed || (eip1191ChainId !== undefined && hasEip1191Checksum(text, eip1191ChainId))
}

/** Returns the address in EIP-1191's spelling for the chain id, which a chain such as Rootstock shows. */
export function formatEip1191(address: EvmAddress, chainId: ChainId): string {
    return eip1191Spelling(address, chainId)
}

// Returns the 0x address, given in any case, spelled with the chain's EIP-1191 checksum.
function eip1191Spelling(address: string, chainId: ChainId): string {
    const lower = address.slice(2).toLowerCase()
    const hash = keccak256(toUtf8Bytes(`${chainId}0x${lower}`)).slice(2)
    return `0x${[...lower].map((char, i) => (parseInt(hash[i], 16) >= 8 ? char.toUpperCase() : char)).join('')}`
}

/**
 * Returns a schema that parses an EVM address in data. It takes text with a valid EIP-55 checksum, or with a valid
 * EIP-1191 checksum for `eip1191ChainId` when that is given. It reports a zod issue for any other text, lowercase and
 * uppercase included (README, "Addresses").
 */
function evmAddressSchemaOn(eip1191ChainId?: ChainId) {
    return z
        .custom<EvmAddressText>((value) => typeof value === 'string' && value.startsWith('0x'), 'an EVM address')
        .transform((text, ctx) => {
            const parsed = evmAddressOf(text, eip1191ChainId)
            if (!parsed) {
                ctx.addIssue({ code: 'custom', message: notAnAddress(text) })
                return z.NEVER
            }
            if (!hasChecksum(text, parsed, eip1191ChainId)) {
                ctx.addIssue({ code: 'custom', message: `${text} has no checksum: write it as ${parsed}.` })
                return z.NEVER
            }
            return parsed
        })
}

/** The schema of an EVM address in data: text with a valid EIP-55 checksum, which it parses into an `EvmAddress`. */
export const evmAddressSchema = evmAddressSchemaOn()

export type EvmAddressSchema = typeof evmAddressSchema

/**
 * Returns the schema of one chain's data, whose EVM addresses also take that chain's own checksum (README,
 * "Addresses"). The given `checksumChainOf` reads the chain from the data before the data is checked.
 */
export function withChainChecksum<S extends z.ZodType>(
    schemaOf: (address: EvmAddressSchema) => S,
    checksumChainOf: (input: Partial<z.input<S>>) => ChainId | undefined
) {
    const schemaOn = memoize((chainId: ChainId | undefined) =>
        schemaOf(chainId === undefined ? evmAddressSchema : evmAddressSchemaOn(chainId))
    )
    return z
        .custom<z.input<S>>((value) => typeof value === 'object' && value !== null, 'an object')
        .transform((input, ctx): z.output<S> => {
            const parsed = schemaOn(checksumChainOf(input)).safeParse(input)
            if (parsed.success) return parsed.data
            for (const issue of parsed.error.issues) ctx.addIssue({ ...issue })
            return z.NEVER
        })
}
