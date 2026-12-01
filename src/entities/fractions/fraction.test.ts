import Big from 'big.js'
import Decimal from 'decimal.js-light'
import { describe, expect, it } from 'vitest'

import { Rounding } from '../../constants'
import { Fraction } from './fraction'

const third = new Fraction('1', '3')

describe('Fraction formatting', () => {
    it('leaves the Decimal and Big defaults that consumers import alone', () => {
        expect(third.toSignificant(2, undefined, Rounding.ROUND_DOWN)).toBe('0.33')
        expect(third.toFixed(1, undefined, Rounding.ROUND_UP)).toBe('0.4')

        expect(Decimal.precision).toBe(20)
        expect(Decimal.rounding).toBe(Decimal.ROUND_HALF_UP)
        expect(Big.DP).toBe(20)
        expect(Big.RM).toBe(1)
    })

    it('rounds toExact half up, whatever toFixed rounded before', () => {
        third.toFixed(1, undefined, Rounding.ROUND_UP)
        expect(third.toExact(3)).toBe('0.333')
    })
})
