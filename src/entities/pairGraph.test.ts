import { describe, expect, expectTypeOf, it } from 'vitest'

import { parseEvmAddress } from '../addresses'
import { ChainId } from '../constants'
import { Deployment, type DeployedChain } from '../crosschain/deployment'
import { InsufficientInputAmountError, InsufficientReservesError } from '../errors'
import { hardhatAddresses, localChainData } from '../testing/localChain.fixture'
import { Chain } from './chain'
import { Percent, TokenAmount } from './fractions'
import { Pair } from './pair'
import { type BestTrades, PairGraph } from './pairGraph'
import { Route } from './route'
import { Token } from './token'
import { Trade } from './trade'

const [, usdAddress, daiAddress, btcAddress] = hardhatAddresses
const chain = new Chain(localChainData())
const weth = chain.wrappedGasToken!
const usd = new Token(chain, { address: usdAddress, decimals: 6, symbol: 'USD' })
const dai = new Token(chain, { address: daiAddress, decimals: 18, symbol: 'DAI' })
const btc = new Token(chain, { address: btcAddress, decimals: 8, symbol: 'BTC' })
const amount = (token: Token, raw: string) => new TokenAmount(token, raw)
const pair = (a: TokenAmount, b: TokenAmount, n: number) =>
    new Pair(a, b, parseEvmAddress(`0x${n.toString(16).padStart(40, '0')}`))
// ETH -> USD only through DAI
const ethDai = pair(amount(weth, '1000000000000000000000'), amount(dai, '2000000000000000000000000'), 1)
const daiUsd = pair(amount(dai, '1000000000000000000000000'), amount(usd, '1000000000000'), 2)
const graph = new PairGraph(chain, [ethDai, daiUsd])

describe('PairGraph', () => {
    it('finds a trade of several hops, from and to the gas token', () => {
        const { trades, errors } = graph.bestTradesExactIn(amount(chain.gasToken, '1000000000000000000'), usd)
        expect(errors).toEqual([])
        expect(trades).toHaveLength(1)
        expect(trades[0].route.path.map((token) => token.symbol)).toEqual(['WETH', 'DAI', 'USD'])
        expect(trades[0].inputAmount.token).toBe(chain.gasToken)

        const [exactOut] = graph.bestTradesExactOut(chain.gasToken, amount(usd, '1000000')).trades
        expect(exactOut.route.path.map((token) => token.symbol)).toEqual(['WETH', 'DAI', 'USD'])
        expect(exactOut.outputAmount.raw.toString()).toBe('1000000')
    })

    it('rejects a search for no trades, even when no route exists', () => {
        expect(() => graph.bestTradesExactIn(amount(usd, '1'), usd, { maxNumResults: 0 })).toThrow('MAX_NUM_RESULTS')
    })

    it('takes no more hops than allowed', () => {
        expect(graph.bestTradesExactIn(amount(weth, '1000000000000000000'), usd, { maxHops: 1 }).trades).toEqual([])
    })

    it('says why the amount cannot start through a pair: too little in, or more out than it holds', () => {
        // one wei of DAI is worth less than a unit of either other token
        const exactIn = graph.bestTradesExactIn(amount(dai, '1'), usd)
        expect(exactIn.trades).toEqual([])
        expect(exactIn.errors).toHaveLength(2)
        for (const error of exactIn.errors) expect(error).toBeInstanceOf(InsufficientInputAmountError)

        const exactOut = graph.bestTradesExactOut(weth, amount(usd, '1000000000000'))
        expect(exactOut.trades).toEqual([])
        expect(exactOut.errors[0]).toBeInstanceOf(InsufficientReservesError)
    })

    it('lists no error for a pair with an empty reserve', () => {
        const empty = new PairGraph(chain, [pair(amount(dai, '0'), amount(usd, '1000000'), 8)])
        expect(empty.bestTradesExactIn(amount(dai, '1'), usd)).toEqual({ trades: [], errors: [] })
        expect(empty.bestTradesExactOut(dai, amount(usd, '1'))).toEqual({ trades: [], errors: [] })
    })
})

// The types are checked by tsc; each test also checks the value they describe.
describe("a PairGraph's trades keep their tokens' type", () => {
    const ethereum = Deployment.named('mainnet').chain(ChainId.ETH_MAINNET)
    const usdc = new Token(ethereum, { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', decimals: 6 })
    const wethUsdc = pair(
        new TokenAmount(ethereum.wrappedGasToken!, '1000000000000000000000'),
        new TokenAmount(usdc, '3000000000000'),
        9
    )
    const deployed = new PairGraph(ethereum, [wethUsdc])

    it('on a deployed chain, from and to its gas token', () => {
        const [exactIn] = deployed.bestTradesExactIn(
            new TokenAmount(ethereum.gasToken, '1000000000000000000'),
            usdc
        ).trades
        expectTypeOf(exactIn).toEqualTypeOf<Trade<Token<DeployedChain>>>()
        expectTypeOf(exactIn.outputAmount).toEqualTypeOf<TokenAmount<Token<DeployedChain>>>()
        expectTypeOf(exactIn.minimumAmountOut(new Percent('1', '100'))).toEqualTypeOf<
            TokenAmount<Token<DeployedChain>>
        >()
        expectTypeOf(exactIn.route.input).toEqualTypeOf<Token<DeployedChain>>()
        expect(exactIn.inputAmount.token).toBe(ethereum.gasToken)
        expect(exactIn.outputAmount.token).toBe(usdc)

        const [exactOut] = deployed.bestTradesExactOut(
            usdc,
            new TokenAmount(ethereum.gasToken, '1000000000000000')
        ).trades
        expectTypeOf(exactOut.outputAmount).toEqualTypeOf<TokenAmount<Token<DeployedChain>>>()
        expectTypeOf(exactOut.maximumAmountIn(new Percent('1', '100'))).toEqualTypeOf<
            TokenAmount<Token<DeployedChain>>
        >()
        // the caller's gas token, not the wrapped token that the pair holds
        expect(exactOut.outputAmount.token).toBe(ethereum.gasToken)
        expect(exactOut.route.path).toEqual([usdc, ethereum.wrappedGasToken])
    })

    it("of a deployment's token, as the type that both tokens are", () => {
        const deployedUsdc = ethereum.tokens().find((token) => token.equals(usdc))!
        const [trade] = deployed.bestTradesExactIn(new TokenAmount(deployedUsdc, '1000000'), ethereum.gasToken).trades
        expectTypeOf(trade.inputAmount).toEqualTypeOf<TokenAmount<Token<DeployedChain>>>()
        expect(trade.inputAmount.token).toBe(deployedUsdc)
        expect(trade.outputAmount.token).toBe(ethereum.gasToken)
    })

    it("on a plain chain, as the chain's tokens", () => {
        const [trade] = graph.bestTradesExactIn(new TokenAmount(chain.gasToken, '1000000000000000000'), usd).trades
        expectTypeOf(trade.outputAmount).toEqualTypeOf<TokenAmount<Token<Chain>>>()
        expectTypeOf(trade.minimumAmountOut(new Percent('1', '100'))).toEqualTypeOf<TokenAmount<Token<Chain>>>()
        expect(trade.outputAmount.token).toBe(usd)
    })

    it('as plain tokens, through the deprecated Trade.bestTradeExactIn/Out', () => {
        const exactIn = Trade.bestTradeExactIn(
            [wethUsdc],
            new TokenAmount(ethereum.gasToken, '1000000000000000000'),
            usdc
        )
        expectTypeOf(exactIn).toEqualTypeOf<BestTrades>()
        expectTypeOf(exactIn.trades[0].outputAmount).toEqualTypeOf<TokenAmount>()
        expect(exactIn.trades[0].outputAmount.token).toBe(usdc)
        const exactOut = Trade.bestTradeExactOut([wethUsdc], usdc, new TokenAmount(ethereum.gasToken, '1000'))
        expectTypeOf(exactOut).toEqualTypeOf<Trade[]>()
        expect(exactOut[0].outputAmount.token).toBe(ethereum.gasToken)
    })

    it('as plain tokens, for plain tokens, through the deprecated new Route(pairs, input, output)', () => {
        const route = new Route([wethUsdc], ethereum.gasToken as Token, usdc as Token)
        expectTypeOf(route).toEqualTypeOf<Route>()
        expectTypeOf(
            Trade.exactIn(route, new TokenAmount(ethereum.gasToken, '1000000000000000000'))
        ).toEqualTypeOf<Trade>()
        expect(route.chain.id).toBe(ChainId.ETH_MAINNET)
    })
})

// several routes between each two tokens, through pairs of different depth and price
const web = new PairGraph(chain, [
    ethDai,
    daiUsd,
    pair(amount(weth, '500000000000000000000'), amount(usd, '1010000000000'), 3),
    pair(amount(weth, '2000000000000000000000'), amount(btc, '10000000000'), 4),
    pair(amount(btc, '1000000000'), amount(usd, '1000000000000'), 5),
    pair(amount(dai, '3000000000000000000000000'), amount(btc, '3000000000'), 6),
    pair(amount(usd, '1'), amount(dai, '1'), 7),
])
const summary = ({ trades, errors }: ReturnType<PairGraph['bestTradesExactIn']>) => ({
    trades: trades.map((trade) => [
        trade.route.path.map((token) => token.symbol).join('>'),
        trade.inputAmount.raw.toString(),
        trade.outputAmount.raw.toString(),
    ]),
    errors: errors.map((error) => error.constructor.name),
})

describe('PairGraph search', () => {
    it('keeps its results over several routes', () => {
        expect({
            in: summary(web.bestTradesExactIn(amount(weth, '1000000000000000000'), usd)),
            inAll: summary(web.bestTradesExactIn(amount(usd, '1000000000'), weth, { maxNumResults: 10 })),
            inOneHop: summary(web.bestTradesExactIn(amount(dai, '1000000000000000000000'), btc, { maxHops: 1 })),
            inTwoHops: summary(
                web.bestTradesExactIn(amount(chain.gasToken, '3000000000000000000'), dai, {
                    maxHops: 2,
                    maxNumResults: 5,
                })
            ),
            inTiny: summary(web.bestTradesExactIn(amount(usd, '1'), btc, { maxNumResults: 10 })),
            out: summary(web.bestTradesExactOut(weth, amount(usd, '1000000'))),
            outAll: summary(web.bestTradesExactOut(btc, amount(dai, '1000000000000000000'), { maxNumResults: 10 })),
            outTwoHops: summary(
                web.bestTradesExactOut(usd, amount(chain.gasToken, '1000000000000000'), { maxHops: 2 })
            ),
            outHuge: summary(web.bestTradesExactOut(weth, amount(usd, '2000000000000'), { maxNumResults: 10 })),
        }).toMatchInlineSnapshot(`
          {
            "in": {
              "errors": [],
              "trades": [
                [
                  "WETH>BTC>USD",
                  "1000000000000000000",
                  "4943013693",
                ],
                [
                  "WETH>BTC>DAI>USD",
                  "1000000000000000000",
                  "4920150822",
                ],
                [
                  "WETH>USD",
                  "1000000000000000000",
                  "2009932195",
                ],
              ],
            },
            "inAll": {
              "errors": [
                "InsufficientInputAmountError",
              ],
              "trades": [
                [
                  "USD>DAI>WETH",
                  "1000000000",
                  "496263080724214160",
                ],
                [
                  "USD>BTC>DAI>WETH",
                  "1000000000",
                  "494610902829445159",
                ],
                [
                  "USD>WETH",
                  "1000000000",
                  "493077625353982257",
                ],
                [
                  "USD>BTC>WETH",
                  "1000000000",
                  "198583876663953742",
                ],
                [
                  "USD>DAI>BTC>WETH",
                  "1000000000",
                  "197922797344624905",
                ],
              ],
            },
            "inOneHop": {
              "errors": [
                "InsufficientInputAmountError",
              ],
              "trades": [
                [
                  "DAI>BTC",
                  "1000000000000000000000",
                  "996668",
                ],
              ],
            },
            "inTiny": {
              "errors": [
                "InsufficientInputAmountError",
                "InsufficientInputAmountError",
              ],
              "trades": [],
            },
            "inTwoHops": {
              "errors": [],
              "trades": [
                [
                  "WETH>BTC>DAI",
                  "3000000000000000000",
                  "14814351947377484857435",
                ],
                [
                  "WETH>DAI",
                  "3000000000000000000",
                  "5964161193869137410006",
                ],
                [
                  "WETH>USD>DAI",
                  "3000000000000000000",
                  "5952233838138319111699",
                ],
              ],
            },
            "out": {
              "errors": [
                "InsufficientReservesError",
              ],
              "trades": [
                [
                  "WETH>BTC>USD",
                  "201404232858899",
                  "1000000",
                ],
                [
                  "WETH>BTC>DAI>USD",
                  "202006038396171",
                  "1000000",
                ],
                [
                  "WETH>USD",
                  "496539613940828",
                  "1000000",
                ],
              ],
            },
            "outAll": {
              "errors": [
                "InsufficientReservesError",
              ],
              "trades": [
                [
                  "BTC>DAI",
                  "1004",
                  "1000000000000000000",
                ],
                [
                  "BTC>USD>DAI",
                  "1007",
                  "1000000000000000000",
                ],
                [
                  "BTC>USD>WETH>DAI",
                  "1020",
                  "1000000000000000000",
                ],
                [
                  "BTC>WETH>USD>DAI",
                  "2498",
                  "1000000000000000000",
                ],
                [
                  "BTC>WETH>DAI",
                  "2516",
                  "1000000000000000000",
                ],
              ],
            },
            "outHuge": {
              "errors": [
                "InsufficientReservesError",
                "InsufficientReservesError",
                "InsufficientReservesError",
                "InsufficientReservesError",
              ],
              "trades": [],
            },
            "outTwoHops": {
              "errors": [],
              "trades": [
                [
                  "USD>DAI>WETH",
                  "2012061",
                  "1000000000000000",
                ],
                [
                  "USD>WETH",
                  "2026083",
                  "1000000000000000",
                ],
                [
                  "USD>BTC>WETH",
                  "5031119",
                  "1000000000000000",
                ],
              ],
            },
          }
        `)
    })
})
