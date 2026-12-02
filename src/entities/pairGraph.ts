import invariant from 'tiny-invariant'

import { TradeType } from '../constants'
import { InsufficientInputAmountError, InsufficientReservesError } from '../errors'
import { bestOf } from '../utils'
import type { Chain } from './chain'
import type { TokenAmount } from './fractions'
import { Pair } from './pair'
import { Route } from './route'
import type { Token } from './token'
import { Trade, tradeComparator } from './trade'

export interface BestTradeOptions {
    /** The number of trades to return, at most. Defaults to 3. */
    maxNumResults?: number
    /** The number of pairs a trade goes through, at most. Defaults to 3. */
    maxHops?: number
}

const swapErrors = [InsufficientInputAmountError, InsufficientReservesError] as const

export type SwapError = InstanceType<(typeof swapErrors)[number]>

function isSwapError(error: unknown): error is SwapError {
    return swapErrors.some((swapError) => error instanceof swapError)
}

interface TradeSearch<T extends Token> {
    input: T
    output: T
    exact: TokenAmount<T>
    type: TradeType
}

/**
 * The best trades a search found, and why the amount could not start through some pairs. `T` is the type of the
 * searched tokens, which the trades keep (Trade).
 */
export interface BestTrades<T extends Token = Token> {
    /** Best first, as tradeComparator ranks them. */
    trades: Trade<T>[]
    /**
     * The error of each pair that holds the exact amount's token and has both reserves, but cannot swap the amount.
     * That token is the input of an exact-in search and the output of an exact-out one.
     */
    errors: SwapError[]
}

/**
 * Uniswap V2 pairs on one chain, searched for the best trades between two tokens. The graph only finds routes, and each
 * Trade does its own swaps (svc-symbiosis-api task rdyrn, State). A trade takes one route, so a split among routes
 * could do better.
 */
export class PairGraph {
    public constructor(
        public readonly chain: Chain,
        public readonly pairs: readonly Pair[]
    ) {
        Pair.assertAllOn(chain, pairs)
    }

    /** Returns the best trades from the exact `amountIn` to `tokenOut`. */
    public bestTradesExactIn<T extends Token>(
        amountIn: TokenAmount<T>,
        tokenOut: T,
        options: BestTradeOptions = {}
    ): BestTrades<T> {
        return this.bestTrades(
            { input: amountIn.token, output: tokenOut, exact: amountIn, type: TradeType.EXACT_INPUT },
            options
        )
    }

    /** Returns the best trades from `tokenIn` to the exact `amountOut`. */
    public bestTradesExactOut<T extends Token>(
        tokenIn: T,
        amountOut: TokenAmount<T>,
        options: BestTradeOptions = {}
    ): BestTrades<T> {
        return this.bestTrades(
            { input: tokenIn, output: amountOut.token, exact: amountOut, type: TradeType.EXACT_OUTPUT },
            options
        )
    }

    private bestTrades<T extends Token>(
        search: TradeSearch<T>,
        { maxNumResults = 3, maxHops = 3 }: BestTradeOptions
    ): BestTrades<T> {
        invariant(maxHops > 0, 'MAX_HOPS')
        invariant(maxNumResults > 0, 'MAX_NUM_RESULTS')
        const { input, output } = search
        const routes = Array.from(
            paths(this.pairs, input.wrapped, output.wrapped, maxHops),
            (path) => new Route(this.chain, path, input, output)
        )
        return {
            trades: bestOf(
                routes.map((route) => tryTrade(route, search)).filter(isTrade),
                maxNumResults,
                tradeComparator
            ),
            errors: this.firstHops(search)
                .map((route) => tryTrade(route, search))
                .filter(isSwapError),
        }
    }

    // A first hop ends at a pair's token, so its route is of plain tokens.
    private firstHops({ input, output, exact, type }: TradeSearch<Token>): Route[] {
        const token = exact.token.wrapped
        return this.pairs
            .filter((pair) => pair.canSwap(token))
            .map((pair) => {
                const other = pair.otherToken(token)
                const [from, to] = type === TradeType.EXACT_INPUT ? [input, other] : [other, output]
                return new Route(this.chain, [pair], from, to)
            })
    }
}

// Yields each path from `from` to `to` through `pairs` that uses each pair at most once and has at most `hops` pairs.
// Equal trades rank in the order this yields them.
function* paths(pairs: readonly Pair[], from: Token, to: Token, hops: number): Generator<Pair[]> {
    for (const [i, pair] of pairs.entries()) {
        if (!pair.involvesToken(from)) continue
        const next = pair.otherToken(from)
        if (next.equals(to)) {
            yield [pair]
        } else if (hops > 1 && pairs.length > 1) {
            const others = pairs.slice(0, i).concat(pairs.slice(i + 1))
            for (const path of paths(others, next, to, hops - 1)) yield [pair, ...path]
        }
    }
}

// The trade along `route`, or the error when a pair on it cannot take the amount.
function tryTrade<T extends Token>(route: Route<T>, { exact, type }: TradeSearch<T>): Trade<T> | SwapError {
    try {
        return new Trade(route, exact, type)
    } catch (error) {
        if (isSwapError(error)) return error
        throw error
    }
}

function isTrade<T extends Token>(tried: Trade<T> | SwapError): tried is Trade<T> {
    return tried instanceof Trade
}
