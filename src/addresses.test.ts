import { describe, expect, expectTypeOf, it } from 'vitest'
import { ZodError } from 'zod'

import { type EvmAddress, evmAddressSchema, parseEvmAddress, ZeroEvmAddress } from './addresses'
import { InputError } from './errors'

const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'

describe('EvmAddress', () => {
    it('is made by a parser, not from a string literal', () => {
        expectTypeOf(WETH).not.toExtend<EvmAddress>()
        expectTypeOf(parseEvmAddress(WETH)).toEqualTypeOf<EvmAddress>()
        expectTypeOf(evmAddressSchema.parse(WETH)).toEqualTypeOf<EvmAddress>()
        expectTypeOf(parseEvmAddress(WETH)).toExtend<string>()
    })
})

describe('evmAddressSchema', () => {
    it('parses EIP-55 text', () => {
        expect(evmAddressSchema.parse(WETH)).toBe(WETH)
    })

    it('reports a zod issue for an address without a checksum, naming its EIP-55 form', () => {
        for (const text of [WETH.toLowerCase(), `0x${WETH.slice(2).toUpperCase()}`]) {
            expect(evmAddressSchema.safeParse(text).error?.issues[0].message).toBe(
                `${text} has no checksum: write it as ${WETH}.`
            )
        }
    })

    it('reports a zod issue for text that is not an address', () => {
        const wrongCase = WETH.replace('C02aaA', 'C02AAA')
        for (const text of [wrongCase, '', '0x1234', WETH.slice(2)]) {
            expect(() => evmAddressSchema.parse(text)).toThrow(ZodError)
        }
        expect(evmAddressSchema.safeParse(wrongCase).error?.issues[0].message).toBe(
            `${wrongCase} is not a valid address.`
        )
    })
})

describe('parseEvmAddress', () => {
    it('takes text from outside in lowercase, in uppercase or in EIP-55', () => {
        for (const text of [WETH, WETH.toLowerCase(), `0x${WETH.slice(2).toUpperCase()}`]) {
            expect(parseEvmAddress(text)).toBe(WETH)
        }
    })

    it('errors with InputError on text that is not an address', () => {
        expect(() => parseEvmAddress('0x1234')).toThrow(InputError)
        expect(() => parseEvmAddress('0x1234')).toThrow('0x1234 is not a valid address.')
    })
})

describe('ZeroEvmAddress', () => {
    it('is the parsed zero address, equal to a parsed zero address in data', () => {
        expectTypeOf(ZeroEvmAddress).toEqualTypeOf<EvmAddress>()
        expect(ZeroEvmAddress).toBe(parseEvmAddress('0x0000000000000000000000000000000000000000'))
    })
})
