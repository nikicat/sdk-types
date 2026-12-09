import { describe, expect, expectTypeOf, it } from 'vitest'

import {
    type BtcAddress,
    formatTonAddress,
    type NonEmptyAddress,
    parseBtcAddress,
    parseOtherAddress,
    parseSolanaAddress,
    parseTonAddress,
    parseTronAddress,
    type SolanaAddress,
    type TonAddress,
    tronAddressToEvm,
    tronToEvmAddress,
    type TronAddress,
} from './addresses'
import { ChainId } from './constants'
import { InputError } from './errors'

const GENESIS = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'
const P2SH = '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy'
const TRON_BASE58 = 'TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR'
// The 20 bytes of TRON_BASE58 after its 0x41 version byte.
const TRON_HEX = '891cdb91d149f23b1a45d9c5ca78a88d0cb44c18'
const TRON_EIP55 = '0x891cdb91d149f23B1a45D9c5Ca78a88d0cB44C18'
// TRON_EIP55 with the case of one letter flipped.
const TRON_CASE_FLIPPED = '0x891cdb91d149f23b1a45D9c5Ca78a88d0cB44C18'

describe('parseTronAddress', () => {
    it('gives base58 for base58, 41-hex, 0x41-hex and the 0x form of the 20 bytes', () => {
        for (const text of [
            TRON_BASE58,
            `41${TRON_HEX}`,
            `0x41${TRON_HEX}`,
            `0x${TRON_HEX}`,
            `0x${TRON_HEX.toUpperCase()}`,
        ]) {
            expect(parseTronAddress(text)).toBe(TRON_BASE58)
        }
        expectTypeOf(parseTronAddress(TRON_BASE58)).toEqualTypeOf<TronAddress>()
        expectTypeOf(TRON_BASE58).not.toExtend<TronAddress>()
    })

    it('refuses a bad checksum, a short text, a Bitcoin address, whose version byte is not 0x41, and a 0X prefix', () => {
        for (const text of [`${TRON_BASE58.slice(0, -1)}S`, TRON_BASE58.slice(0, 8), GENESIS, '0X' + TRON_HEX]) {
            expect(() => parseTronAddress(text)).toThrow(InputError)
        }
    })

    it('takes the 0x form of the 20 bytes in EIP-55 and refuses it with a case flipped', () => {
        expect(parseTronAddress(TRON_EIP55)).toBe(TRON_BASE58)
        expect(() => parseTronAddress(TRON_CASE_FLIPPED)).toThrow(InputError)
    })

    it('gives the EIP-55 form of the 20 bytes for calldata', () => {
        expect(tronToEvmAddress(parseTronAddress(TRON_BASE58))).toBe(TRON_EIP55)
    })
})

describe('tronAddressToEvm (deprecated)', () => {
    it('gives the lowercase 0x form of a Tron address in base58 or 41 hex, as 0.1 did', () => {
        expect(tronAddressToEvm(TRON_BASE58)).toBe(`0x${TRON_HEX}`)
        expect(tronAddressToEvm(`41${TRON_HEX}`)).toBe(`0x${TRON_HEX}`)
    })

    it('returns a 0x address and the empty address as given', () => {
        expect(tronAddressToEvm(TRON_CASE_FLIPPED)).toBe(TRON_CASE_FLIPPED)
        expect(tronAddressToEvm(`0X${TRON_HEX}`)).toBe(`0X${TRON_HEX}`)
        expect(tronAddressToEvm('')).toBe('')
    })

    it('errors with InputError on text that is not a Tron address, such as a BTC address', () => {
        expect(() => tronAddressToEvm(GENESIS)).toThrow(InputError)
    })
})

describe('NonEmptyAddress (deprecated)', () => {
    it('takes a string literal of each kind, as 0.1 did', () => {
        expectTypeOf<'0x891cdb91d149f23B1a45D9c5Ca78a88d0cB44C18'>().toExtend<NonEmptyAddress>()
        expectTypeOf<'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs'>().toExtend<NonEmptyAddress>()
        expectTypeOf<'TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR'>().toExtend<NonEmptyAddress>()
        expectTypeOf<typeof GENESIS>().toExtend<NonEmptyAddress>()
    })
})

describe('parseTonAddress', () => {
    // A jetton master in sdk-types' data, bounceable and url-safe.
    const FRIENDLY = 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs'

    it('gives one raw form for the bounceable, non-bounceable, standard base64 and raw spellings', () => {
        const raw = parseTonAddress(FRIENDLY)
        expect(raw).toMatch(/^0:[0-9a-f]{64}$/)
        const nonBounceable = formatTonAddress(raw, { bounceable: false })
        expect(nonBounceable.startsWith('UQ')).toBe(true)
        const standard = FRIENDLY.replace(/-/g, '+').replace(/_/g, '/')
        for (const text of [FRIENDLY, nonBounceable, standard, raw, raw.toUpperCase()]) {
            expect(parseTonAddress(text)).toBe(raw)
        }
        expectTypeOf(raw).toEqualTypeOf<TonAddress>()
    })

    it('formats back to the friendly spelling it was given', () => {
        expect(formatTonAddress(parseTonAddress(FRIENDLY), { bounceable: true })).toBe(FRIENDLY)
    })

    it('keeps a masterchain address through both forms, and refuses a workchain outside a signed byte', () => {
        const raw = `-1:${'ab'.repeat(32)}`
        expect(parseTonAddress(formatTonAddress(parseTonAddress(raw), { bounceable: true, testOnly: true }))).toBe(raw)
        expect(() => parseTonAddress(`128:${'ab'.repeat(32)}`)).toThrow(InputError)
    })

    it('starts the test-only forms with kQ and 0Q', () => {
        const raw = parseTonAddress(FRIENDLY)
        expect(formatTonAddress(raw, { bounceable: true, testOnly: true }).startsWith('kQ')).toBe(true)
        expect(formatTonAddress(raw, { bounceable: false, testOnly: true }).startsWith('0Q')).toBe(true)
    })

    it('refuses a bad crc16, a raw form with a short hash and text in neither form', () => {
        const wrongLength = [FRIENDLY.slice(0, -1), `${FRIENDLY}A`, `${FRIENDLY}AAAA`, `${FRIENDLY}==`]
        for (const text of [`${FRIENDLY.slice(0, -1)}t`, `0:${'ab'.repeat(31)}`, 'not an address', ...wrongLength]) {
            expect(() => parseTonAddress(text)).toThrow(InputError)
        }
    })
})

describe('parseBtcAddress', () => {
    it('takes legacy, segwit v0 and taproot addresses on bitcoin, segwit in lowercase', () => {
        // BIP-173 and BIP-350 test vectors.
        expect(parseBtcAddress('BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4', 'bitcoin')).toBe(
            'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'
        )
        const taproot = 'bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0'
        for (const text of [GENESIS, P2SH, taproot]) {
            expect(parseBtcAddress(text, 'bitcoin')).toBe(text)
        }
        expectTypeOf(parseBtcAddress(taproot, 'bitcoin')).toEqualTypeOf<BtcAddress>()
    })

    it('takes a testnet address only on testnet', () => {
        const testnet = 'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx'
        expect(parseBtcAddress(testnet, 'testnet')).toBe(testnet)
        expect(() => parseBtcAddress(testnet, 'bitcoin')).toThrow(InputError)
    })

    it('refuses mixed case, a bad checksum and a taproot address with a bech32 checksum', () => {
        for (const text of [
            'bc1qW508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
            'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5',
            `${GENESIS.slice(0, -1)}b`,
            // BIP-350: a version 1 program needs bech32m.
            'bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqh2y7hd',
        ]) {
            expect(() => parseBtcAddress(text, 'bitcoin')).toThrow(InputError)
        }
    })
})

describe('parseSolanaAddress', () => {
    it('takes a 32-byte key in canonical base58', () => {
        const usdc = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
        expect(parseSolanaAddress(usdc)).toBe(usdc)
        expectTypeOf(parseSolanaAddress(usdc)).toEqualTypeOf<SolanaAddress>()
    })

    it('refuses a key that is not 32 bytes and text that is not base58', () => {
        for (const text of ['EPjFWdd5AufqSSqe', '0OIl', '']) {
            expect(() => parseSolanaAddress(text)).toThrow(InputError)
        }
    })
})

describe('parseOtherAddress', () => {
    it('keeps a Bitcoin Cash address as typed, with or without its prefix', () => {
        const cashAddr = 'qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a'
        for (const text of [cashAddr, `bitcoincash:${cashAddr}`]) {
            expect(parseOtherAddress(text, ChainId.BCH_MAINNET)).toBe(text)
        }
    })

    it('takes a well-formed XRP address and refuses a malformed one', () => {
        for (const text of ['xHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh', 'rHb9', '']) {
            expect(() => parseOtherAddress(text, ChainId.XRP_MAINNET)).toThrow(InputError)
        }
        expect(parseOtherAddress('rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh', ChainId.XRP_MAINNET)).toBe(
            'rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh'
        )
    })

    it('takes any non-empty text on a chain with no known format, such as Tempo', () => {
        expect(parseOtherAddress('anything', ChainId.TEMPO_MAINNET)).toBe('anything')
        expect(() => parseOtherAddress('', ChainId.TEMPO_MAINNET)).toThrow(InputError)
    })
})
