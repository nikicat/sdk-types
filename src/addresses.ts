import { getAddress } from '@ethersproject/address'
import { arrayify, hexlify, isHexString } from '@ethersproject/bytes'
import { keccak256 } from '@ethersproject/keccak256'
import { toUtf8Bytes } from '@ethersproject/strings'
import { bech32, bech32m } from 'bech32'
import bs58 from 'bs58'
import bs58check from 'bs58check'
import { z } from 'zod'

import type { ChainId } from './constants'
import { isValidRecipientAddress } from './crosschain/addressValidation'
import type { ChainKind } from './crosschain/types'
import { InputError } from './errors'
import { memoize } from './utils'

declare const brand: unique symbol
/** A `T` that only this module's parsers make (README, "Addresses"). */
type Brand<T, B extends string> = T & { readonly [brand]: B }

/**
 * The text of an address of any kind as a request sends it, which only the parsers turn into a branded type (README,
 * "Addresses").
 */
export type Address = string

export type EmptyAddress = ''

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
    return orNotAnAddress(address, evmAddressOf(address, eip1191ChainId))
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

// Returns the given `parsed`. Errors with InputError, naming `text`, when `parsed` is undefined.
function orNotAnAddress<A>(text: string, parsed: A | undefined): A {
    if (parsed === undefined) throw new InputError(notAnAddress(text))
    return parsed
}

// Returns the schema that parses an address in data with `addressOf`. The schema reports a zod issue for text that
// `addressOf` refuses.
function addressSchemaOf<A>(addressOf: (text: string) => A | undefined) {
    return z.string().transform((text, ctx): A => {
        const parsed = addressOf(text)
        if (parsed !== undefined) return parsed
        ctx.addIssue({ code: 'custom', message: notAnAddress(text) })
        return z.NEVER
    })
}

/**
 * The address of a token's contract in EIP-55 form, converted to EVM form on Tron (README, "Deployments and chains").
 * A native gas token (`Token.isNative`) has the empty address.
 */
export type TokenAddress = EvmAddress | EmptyAddress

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

// Tron

/** A Tron address in base58, its 0x41 version byte checked (README, "Addresses"). */
export type TronAddress = Brand<`T${string}`, 'tron'>

const TRON_VERSION = 0x41

/**
 * Returns the base58 form of a Tron address. It takes base58, hex with the 41 version byte (`41…` or `0x41…`), or the
 * 0x form of the address's 20 bytes as `parseEvmAddress` takes it. Requests send the hex forms (README, "Addresses").
 * Errors with InputError when the text is none of these.
 */
export function parseTronAddress(text: string): TronAddress {
    return orNotAnAddress(text, tronAddressOf(text))
}

function tronAddressOf(text: string): TronAddress | undefined {
    const hash = tronHashOf(text)
    return hash && (bs58check.encode(Uint8Array.of(TRON_VERSION, ...hash)) as TronAddress)
}

// The 20 bytes of a Tron address in any form parseTronAddress takes, or undefined.
function tronHashOf(text: string): Uint8Array | undefined {
    if (/^(?:0x)?[0-9a-fA-F]{42}$/.test(text)) {
        const [version, ...hash] = arrayify(text, { allowMissingPrefix: true })
        return version === TRON_VERSION ? Uint8Array.from(hash) : undefined
    }
    if (text.startsWith('0x')) {
        const evm = evmAddressOf(text)
        return evm && arrayify(evm)
    }
    const payload = base58CheckPayloadOf(text)
    return payload?.version === TRON_VERSION ? payload.hash : undefined
}

/**
 * Returns the EVM form of a Tron address, because Tron's contracts and calldata name an address by its 20 bytes
 * (README, "Addresses").
 */
export function tronToEvmAddress(address: TronAddress): EvmAddress {
    // A TronAddress is a 21-byte base58check payload.
    return parseEvmAddress(hexlify(base58CheckPayloadOf(address)!.hash))
}

/**
 * Returns the lowercase 0x form of a Tron address in any form that `parseTronAddress` takes. It returns the empty
 * address, and `0x` or `0X` followed by 40 hex digits, as given. Errors with InputError when `text` is none of these.
 *
 * @deprecated Use `tronToEvmAddress(parseTronAddress(text))`, which returns the EIP-55 form (README, "Upgrading from
 * 0.1").
 */
export function tronAddressToEvm(text: string): string {
    if (text === '' || /^0x[0-9a-f]{40}$/i.test(text)) return text
    return tronToEvmAddress(parseTronAddress(text)).toLowerCase()
}

// The version byte and 20-byte hash of a base58check address, as Tron and legacy BTC write them, or undefined.
function base58CheckPayloadOf(text: string): { version: number; hash: Uint8Array } | undefined {
    const payload = bs58check.decodeUnsafe(text)
    return payload?.length === 21 ? { version: payload[0], hash: payload.slice(1) } : undefined
}

// TON

/**
 * A TON address in its raw form: the workchain, a colon and 64 lowercase hex digits. One account has one raw spelling,
 * while its user-friendly forms differ by their bounce flag (README, "Addresses").
 */
export type TonAddress = Brand<`${number}:${string}`, 'ton'>

// The tag byte of a user-friendly TON address: bounceable or not, and the test-only flag.
const TON_BOUNCEABLE = 0x11
const TON_NON_BOUNCEABLE = 0x51
const TON_TEST_ONLY = 0x80

// The byte offsets in the 36 bytes of a user-friendly TON address. The crc16 covers the bytes before it.
const TON_FRIENDLY = { tag: 0, workchain: 1, hash: 2, crc: 34, length: 36 } as const

// The account that both forms of a TON address name.
type TonAccount = { workchain: number; hash: Uint8Array }

/**
 * Returns the raw form of a TON address (README, "Addresses"). It takes the raw form with its hex digits in any case,
 * or the user-friendly form in base64 or url-safe base64, bounceable or not. Errors with InputError when the text is
 * neither, or when its crc16 is wrong.
 */
export function parseTonAddress(text: string): TonAddress {
    return orNotAnAddress(text, tonAddressOf(text))
}

function tonAddressOf(text: string): TonAddress | undefined {
    const account = tonRawAccountOf(text) ?? tonFriendlyAccountOf(text)
    return account && tonRawText(account)
}

function tonRawAccountOf(text: string): TonAccount | undefined {
    const raw = /^(-?\d{1,3}):([0-9a-fA-F]{64})$/.exec(text)
    const workchain = Number(raw?.[1])
    if (!raw || workchain < -128 || workchain > 127) return undefined
    return { workchain, hash: arrayify(`0x${raw[2]}`) }
}

function tonRawText({ workchain, hash }: TonAccount): TonAddress {
    return `${workchain}:${hexlify(hash).slice(2)}` as TonAddress
}

// The account that a user-friendly TON address names, or undefined. `formatTonAddress` is its inverse.
function tonFriendlyAccountOf(text: string): TonAccount | undefined {
    const bytes = base64UrlBytes(text)
    if (bytes?.length !== TON_FRIENDLY.length) return undefined
    const tag = bytes[TON_FRIENDLY.tag] & ~TON_TEST_ONLY
    if (tag !== TON_BOUNCEABLE && tag !== TON_NON_BOUNCEABLE) return undefined
    const crc = (bytes[TON_FRIENDLY.crc] << 8) | bytes[TON_FRIENDLY.crc + 1]
    if (crc16(bytes.slice(0, TON_FRIENDLY.crc)) !== crc) return undefined
    // The workchain byte is signed.
    const workchain = (bytes[TON_FRIENDLY.workchain] << 24) >> 24
    return { workchain, hash: bytes.slice(TON_FRIENDLY.hash, TON_FRIENDLY.crc) }
}

/**
 * Returns the user-friendly form of a TON address in url-safe base64. The form starts with `EQ` when it is bounceable
 * and with `UQ` when it is not. With `testOnly`, it starts with `kQ` or `0Q` instead (README, "Addresses").
 */
export function formatTonAddress(
    address: TonAddress,
    { bounceable, testOnly = false }: { bounceable: boolean; testOnly?: boolean }
): string {
    // A TonAddress is in the raw form.
    const { workchain, hash } = tonRawAccountOf(address)!
    const bytes = new Uint8Array(TON_FRIENDLY.length)
    bytes[TON_FRIENDLY.tag] = (bounceable ? TON_BOUNCEABLE : TON_NON_BOUNCEABLE) | (testOnly ? TON_TEST_ONLY : 0)
    bytes[TON_FRIENDLY.workchain] = workchain & 0xff
    bytes.set(hash, TON_FRIENDLY.hash)
    const crc = crc16(bytes.slice(0, TON_FRIENDLY.crc))
    bytes[TON_FRIENDLY.crc] = crc >> 8
    bytes[TON_FRIENDLY.crc + 1] = crc & 0xff
    return base64UrlText(bytes)
}

// The bytes of unpadded base64 text in the url-safe or the standard alphabet, or undefined. No unpadded text is 4n + 1
// characters long.
function base64UrlBytes(text: string): Uint8Array | undefined {
    if (!/^[A-Za-z0-9+/_-]*$/.test(text) || text.length % 4 === 1) return undefined
    return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0))
}

// The unpadded url-safe base64 text of the bytes, the inverse of `base64UrlBytes`.
function base64UrlText(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')
}

/** The schema of a TON address in data. It takes the forms that `parseTonAddress` takes and gives a `TonAddress`. */
export const tonAddressSchema = addressSchemaOf(tonAddressOf)

// CRC-16/XMODEM, the checksum of a user-friendly TON address.
function crc16(bytes: Uint8Array): number {
    let crc = 0
    for (const byte of bytes) {
        crc ^= byte << 8
        for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
    return crc
}

// BTC

/**
 * A BTC address on one network, with its checksum checked. A bech32 address is in lowercase, and a base58check address
 * is as given (README, "Addresses").
 */
export type BtcAddress = Brand<
    | `bc1${string}`
    | `tb1${string}`
    | `bcrt1${string}`
    | `1${string}`
    | `3${string}`
    | `m${string}`
    | `n${string}`
    | `2${string}`,
    'btc'
>

export const BTC_NETWORKS = ['bitcoin', 'testnet', 'regtest'] as const

/** A BTC network, as a chain's data names it (`BtcChainData.btcNetwork`). */
export type BtcNetwork = (typeof BTC_NETWORKS)[number]

// The prefix of a segwit address and the version bytes of a base58check address on one network.
type BtcNetworkParams = { hrp: string; pubKeyHash: number; scriptHash: number }

const BTC_PARAMS: Record<BtcNetwork, BtcNetworkParams> = {
    bitcoin: { hrp: 'bc', pubKeyHash: 0x00, scriptHash: 0x05 },
    testnet: { hrp: 'tb', pubKeyHash: 0x6f, scriptHash: 0xc4 },
    regtest: { hrp: 'bcrt', pubKeyHash: 0x6f, scriptHash: 0xc4 },
}

/**
 * Returns the BTC address on the given network. It takes a P2PKH or P2SH address in base58check, or a segwit address
 * in bech32 (version 0) or bech32m (versions 1 to 16), all in lowercase or all in uppercase. Errors with InputError
 * when the text is none of these, or is an address on another network.
 */
export function parseBtcAddress(text: string, network: BtcNetwork): BtcAddress {
    return orNotAnAddress(text, btcAddressOf(text, BTC_PARAMS[network]))
}

function btcAddressOf(text: string, params: BtcNetworkParams): BtcAddress | undefined {
    return btcBase58Of(text, params) ?? btcSegwitOf(text, params)
}

function btcBase58Of(text: string, { pubKeyHash, scriptHash }: BtcNetworkParams): BtcAddress | undefined {
    const version = base58CheckPayloadOf(text)?.version
    return version === pubKeyHash || version === scriptHash ? (text as BtcAddress) : undefined
}

// A segwit address in lowercase, its witness version and program length checked (BIP-173, BIP-350).
function btcSegwitOf(text: string, { hrp }: BtcNetworkParams): BtcAddress | undefined {
    const lower = text.toLowerCase()
    if (text !== lower && text !== text.toUpperCase()) return undefined
    for (const [codec, versionOk] of [
        [bech32, (version: number) => version === 0],
        [bech32m, (version: number) => version >= 1 && version <= 16],
    ] as const) {
        const decoded = codec.decodeUnsafe(lower)
        if (!decoded || decoded.prefix !== hrp || decoded.words.length === 0) continue
        const [version, ...words] = decoded.words
        const program = codec.fromWordsUnsafe(words)
        if (!versionOk(version) || !program) continue
        const lengthOk =
            version === 0 ? program.length === 20 || program.length === 32 : program.length >= 2 && program.length <= 40
        if (lengthOk) return lower as BtcAddress
    }
    return undefined
}

// Solana

/**
 * A Solana account, such as a wallet or a token mint. It is a 32-byte key in canonical base58 (README, "Addresses").
 */
export type SolanaAddress = Brand<string, 'solana'>

/** Returns the address unchanged when it is a Solana account in canonical base58. Errors with InputError otherwise. */
export function parseSolanaAddress(text: string): SolanaAddress {
    return orNotAnAddress(text, solanaAddressOf(text))
}

function solanaAddressOf(text: string): SolanaAddress | undefined {
    const bytes = bs58.decodeUnsafe(text)
    return bytes?.length === 32 && bs58.encode(bytes) === text ? (text as SolanaAddress) : undefined
}

/** The schema of a Solana address in data. It takes what `parseSolanaAddress` takes and gives a `SolanaAddress`. */
export const solanaAddressSchema = addressSchemaOf(solanaAddressOf)

// Other chains

/**
 * An address on a chain of kind `other` (ChainKind), as given. It has no canonical form, so one account may have several
 * spellings, and `===` is not exact for this kind (README, "Addresses").
 */
export type OtherAddress = Brand<string, 'other'>

/**
 * Returns the text as given when it has the address format of the chain `chainId`. It checks no checksum. On a chain
 * with no known format, such as Tempo, it takes any text that is not empty. Errors with InputError when the text does
 * not have the chain's format, or is empty.
 */
export function parseOtherAddress(text: string, chainId: ChainId): OtherAddress {
    return orNotAnAddress(text, isValidRecipientAddress(chainId, text) ? (text as OtherAddress) : undefined)
}

/** The type of an account's address on a chain of each kind (README, "Addresses"). */
export type AccountAddressOf = {
    [K in ChainKind]: {
        evm: EvmAddress
        quai: EvmAddress
        perp: EvmAddress
        tron: TronAddress
        ton: TonAddress
        btc: BtcAddress
        solana: SolanaAddress
        other: OtherAddress
    }[K]
}

/** An account's address on a chain whose kind is not known (README, "Addresses"). */
export type ChainAccountAddress = AccountAddressOf[ChainKind]

/** The kinds of chain whose accounts are EVM addresses (README, "Addresses"). */
export type EvmAccountKind = { [K in ChainKind]: AccountAddressOf[K] extends EvmAddress ? K : never }[ChainKind]

// Deprecated

/** @deprecated Use the address type of the kind, or `ChainAccountAddress` (README, "Upgrading from 0.1"). */
export type NonEmptyAddress =
    | EvmAddressText
    | `T${string}`
    | TonBounceableAddress
    | TonNonbounceableAddress
    | `bc1${string}`
    | `1${string}`
    | `3${string}`

/** @deprecated Use `TonAddress`, and `formatTonAddress` for display (README, "Upgrading from 0.1"). */
export type TonBounceableAddress = `E${string}`

/** @deprecated Use `TonAddress`, and `formatTonAddress` for display (README, "Upgrading from 0.1"). */
export type TonNonbounceableAddress = `U${string}`
