import { describe, expect, it } from 'vitest'

import type { EvmAddressText } from '../addresses'
import { ChainId } from '../constants'
import { computeTradePriceBreakdown } from '../crosschain/tradeUtils'
import { basisPointsToPercent, TokenAmount } from './fractions'
import { Pair } from './pair'
import { Token } from './token'
import { Trade } from './trade'
import { getChainById } from './chainList'

// The snapshots pin the trades that the deprecated Trade.bestTradeExactIn and bestTradeExactOut find for these pairs.
const eth = getChainById(ChainId.ETH_MAINNET)!
const token = (address: EvmAddressText, decimals: number, symbol: string) =>
    new Token({ chainId: ChainId.ETH_MAINNET, address, decimals, symbol })
const weth = eth.wrappedGasToken!
const usdc = token('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 6, 'USDC')
const dai = token('0x6B175474E89094C44Da98b954EedeAC495271d0F', 18, 'DAI')
const usdt = token('0xdAC17F958D2ee523a2206206994597C13D831ec7', 6, 'USDT')
const amount = (t: Token, raw: string) => new TokenAmount(t, raw)
const pairs = [
    new Pair(amount(weth, '1000000000000000000000'), amount(usdc, '3000000000000')),
    new Pair(amount(weth, '500000000000000000000'), amount(dai, '1510000000000000000000000')),
    new Pair(amount(dai, '2000000000000000000000000'), amount(usdc, '2001000000000')),
    new Pair(amount(usdt, '1000000000000'), amount(usdc, '1000500000000')),
    new Pair(amount(usdt, '0'), amount(dai, '0')),
]

const show = (trades: Trade[]) =>
    trades.map((trade) => ({
        path: trade.route.path.map((t) => t.symbol).join('>'),
        pairs: trade.route.pairs.map((pair) => pair.liquidityToken.address).join(','),
        in: `${trade.inputAmount.raw} ${trade.inputAmount.token.symbol}`,
        out: `${trade.outputAmount.raw} ${trade.outputAmount.token.symbol}`,
        impact: trade.priceImpact.toFixed(6),
        breakdown: (({ priceImpactWithoutFee, realizedLPFee }) =>
            `${priceImpactWithoutFee.toFixed(6)} ${realizedLPFee.raw}`)(trade.priceBreakdown()),
    }))

describe('Trade.bestTradeExactIn/Out (deprecated)', () => {
    it.each([
        [weth, '10000000000000000000', usdt],
        [eth.gasToken, '1000000000000000000', usdc],
        [usdt, '1000000000', eth.gasToken],
        [dai, '1000000000000000000000', usdt],
        [usdt, '1', usdc],
    ])('finds the same trades from %s', (from, raw, to) => {
        const { trades, errors } = Trade.bestTradeExactIn(pairs, amount(from, raw), to, {
            maxHops: 3,
            maxNumResults: 3,
        })
        expect({ trades: show(trades), errors: errors.map((e) => e.name) }).toMatchSnapshot()
    })

    it.each([
        [weth, usdt, '1000000000'],
        [eth.gasToken, usdc, '2000000000'],
        [usdt, eth.gasToken, '1000000000000000000'],
        [dai, usdt, '5000000'],
    ])('finds the same trades from %s to an exact %s', (from, to, raw) => {
        expect(
            show(Trade.bestTradeExactOut(pairs, from, amount(to, raw), { maxHops: 3, maxNumResults: 3 }))
        ).toMatchSnapshot()
    })
})

describe('Trade.priceBreakdown', () => {
    const [trade] = Trade.bestTradeExactIn(pairs, amount(dai, '1000000000000000000000'), usdt, { maxHops: 3 }).trades
    const show = ({ priceImpactWithoutFee, realizedLPFee }: Partial<ReturnType<Trade['priceBreakdown']>>) =>
        `${priceImpactWithoutFee?.toFixed(6)} ${realizedLPFee?.raw}`

    it('takes the fee that the pairs charge, 0.3% per hop', () => {
        expect(Pair.fee.toFixed(2)).toBe('0.30')
        expect(show(trade.priceBreakdown())).toBe(show(trade.priceBreakdown(basisPointsToPercent(30))))
    })

    it('gives, through the deprecated computeTradePriceBreakdown, what 0.0.x gave', () => {
        expect(computeTradePriceBreakdown()).toEqual({})
        expect(show(computeTradePriceBreakdown(trade, 0))).toBe(show(trade.priceBreakdown()))
        expect(show(computeTradePriceBreakdown(trade))).toBe(show(trade.priceBreakdown()))
        expect(show(computeTradePriceBreakdown(trade, 25))).toBe(show(trade.priceBreakdown(basisPointsToPercent(25))))
        expect(show(computeTradePriceBreakdown(trade, 25))).not.toBe(show(trade.priceBreakdown()))
    })
})
