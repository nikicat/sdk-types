import JSBI from 'jsbi'

import type { BigintIsh } from '../constants'
import { ONE } from '../constants'
import type { PriceBreakdown, Trade } from '../entities'
import { basisPointsToPercent, Fraction } from '../entities'

export function getMinAmount(slippage: number, amount: BigintIsh): JSBI {
    const slippageTolerance = basisPointsToPercent(slippage)
    return new Fraction(ONE).subtract(slippageTolerance).multiply(amount).quotient
}

/**
 * Returns the breakdown as 0.0.x computed it (task daz9z). It charges `dexFee` basis points per hop, or 0.3% when
 * `dexFee` is 0 or missing. Without a trade, it returns an empty object.
 * @deprecated Use `trade.priceBreakdown()` (Trade) instead, which takes the fee that the trade's pairs charge.
 */
export function computeTradePriceBreakdown(trade?: Trade, dexFee?: number): Partial<PriceBreakdown> {
    return trade ? trade.priceBreakdown(basisPointsToPercent(dexFee || 30)) : {}
}
