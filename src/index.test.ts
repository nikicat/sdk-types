import { describe, expect, it } from 'vitest'

import { evmAddressSchema, solanaAddressSchema, tonAddressSchema } from './index'

describe('the package', () => {
    it('exports a schema for each address kind it parses in token attributes', () => {
        const usdc = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
        expect(evmAddressSchema.parse(usdc)).toBe(usdc)
        expect(tonAddressSchema.parse('EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs')).toMatch(/^0:[0-9a-f]{64}$/)
        expect(solanaAddressSchema.parse('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')).toBe(
            'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
        )
    })
})
