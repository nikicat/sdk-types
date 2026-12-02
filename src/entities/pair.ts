import JSBI from 'jsbi'
import invariant from 'tiny-invariant'

import type { EvmAddress } from '..'
import type { BigintIsh } from '../constants'
import { _1000, _997, ChainId, FIVE, MINIMUM_LIQUIDITY, ONE, ZERO } from '../constants'
import { InsufficientInputAmountError, InsufficientReservesError } from '../errors'
import { parseBigintIsh, sqrt } from '../utils'
import { Percent, Price, TokenAmount } from './fractions'
import type { Chain } from './chain'
import { Token } from './token'

/** @deprecated Nothing in the package uses it any more, and it has no replacement. */
export class MapWithDefault<K, V> extends Map<K, V> {
    #default: () => V
    get(key: K): V {
        if (!this.has(key)) {
            this.set(key, this.#default())
        }
        return super.get(key) as V
    }

    constructor(defaultFunction: () => V, entries?: readonly (readonly [K, V])[] | null) {
        super(entries)
        this.#default = defaultFunction
    }
}

/** Returns the chain of the given token (Token.chain). Errors when it is undefined. */
function requiredChainOf(token: Token): Chain {
    const { chain } = token
    invariant(chain, 'CHAIN')
    return chain
}

/** The result of a swap through a pair. */
export interface PairSwap {
    /** The amount out for getOutputAmount, or the amount in for getInputAmount. */
    amount: TokenAmount
    pairAfter: Pair
}

/**
 * A Uniswap V2 pair at fixed reserves. It never changes, and a swap returns the pair after it. Every swap pays Uniswap
 * V2's 0.3% fee, whatever its DEX charges (svc-symbiosis-api task Th75nt).
 */
export class Pair {
    /** The fee of each swap through a pair (Pair). */
    public static readonly fee = new Percent(JSBI.subtract(_1000, _997), _1000)

    /** The pair's LP token. Its address is the pair contract's address. */
    public readonly liquidityToken: Token
    private readonly tokenAmounts: [TokenAmount, TokenAmount]
    private readonly address: EvmAddress

    /** @deprecated Use the chain's `pairAddress(tokenA, tokenB)` (Chain) instead. */
    public static getAddress(tokenA: Token, tokenB: Token): EvmAddress {
        return requiredChainOf(tokenA).pairAddress(tokenA, tokenB)
    }

    /**
     * @internal Returns the chain of the given pairs' tokens (Token.chain). Errors when there are no pairs, or when
     * that chain is undefined.
     */
    public static chainOf(pairs: readonly Pair[]): Chain {
        invariant(pairs.length > 0, 'PAIRS')
        return requiredChainOf(pairs[0].token0)
    }

    /** @internal Errors when one of the given pairs is not on the given chain. */
    public static assertAllOn(chain: Chain, pairs: readonly Pair[]): void {
        invariant(
            pairs.every((pair) => pair.chainId === chain.id),
            'CHAIN_IDS'
        )
    }

    /** @param address The pair's address, such as its chain's `pairAddress(tokenA, tokenB)`. */
    public constructor(tokenAmountA: TokenAmount, tokenAmountB: TokenAmount, address: EvmAddress)
    /**
     * @deprecated Pass the pair's address (`chain.pairAddress(tokenA, tokenB)`). Without it, the address comes from the
     * tokens' chain (Token.chain), and the constructor errors when that chain is undefined.
     */
    public constructor(tokenAmountA: TokenAmount, tokenAmountB: TokenAmount)
    public constructor(tokenAmountA: TokenAmount, tokenAmountB: TokenAmount, address?: EvmAddress) {
        const tokenAmounts = Token.sorted(tokenAmountA, tokenAmountB)
        this.address = address ?? Pair.getAddress(tokenAmounts[0].token, tokenAmounts[1].token)
        const lpToken = {
            chainId: tokenAmounts[0].token.chainId,
            address: this.address,
            decimals: 18,
            symbol: 'UNI-V2',
            name: 'Uniswap V2',
        }
        const chain = tokenAmounts[0].token.chain
        this.liquidityToken = chain ? new Token(chain, lpToken) : new Token(lpToken)
        this.tokenAmounts = tokenAmounts
    }

    /**
     * Returns true if the token is either token0 or token1
     * @param token to check
     */
    public involvesToken(token: Token): boolean {
        return token.equals(this.token0) || token.equals(this.token1)
    }

    /**
     * Returns the current mid price of the pair in terms of token0, i.e. the ratio of reserve1 to reserve0
     */
    public get token0Price(): Price {
        return new Price(this.token0, this.token1, this.tokenAmounts[0].raw, this.tokenAmounts[1].raw)
    }

    /**
     * Returns the current mid price of the pair in terms of token1, i.e. the ratio of reserve0 to reserve1
     */
    public get token1Price(): Price {
        return new Price(this.token1, this.token0, this.tokenAmounts[1].raw, this.tokenAmounts[0].raw)
    }

    /**
     * Return the price of the given token in terms of the other token in the pair.
     * @param token token to return price of
     */
    public priceOf(token: Token): Price {
        return this.sideOf(token) === 0 ? this.token0Price : this.token1Price
    }

    /**
     * Returns the chain ID of the tokens in the pair.
     */
    public get chainId(): ChainId {
        return this.token0.chainId
    }

    /** The chain of the pair's tokens (Token.chain). */
    public get chain(): Chain | undefined {
        return this.token0.chain
    }

    /** True if either reserve is empty. False otherwise. */
    public get isEmpty(): boolean {
        return JSBI.equal(this.reserve0.raw, ZERO) || JSBI.equal(this.reserve1.raw, ZERO)
    }

    /** True if the pair holds the token and neither reserve is empty. False otherwise. */
    public canSwap(token: Token): boolean {
        return this.involvesToken(token) && !this.isEmpty
    }

    /** Returns the pair's token that is not `token`. Errors when the pair does not hold `token`. */
    public otherToken(token: Token): Token {
        return this.tokenAmounts[1 - this.sideOf(token)].token
    }

    public get token0(): Token {
        return this.tokenAmounts[0].token
    }

    public get token1(): Token {
        return this.tokenAmounts[1].token
    }

    public get reserve0(): TokenAmount {
        return this.tokenAmounts[0]
    }

    public get reserve1(): TokenAmount {
        return this.tokenAmounts[1]
    }

    public reserveOf(token: Token): TokenAmount {
        return this.tokenAmounts[this.sideOf(token)]
    }

    /** Returns 0 for token0 and 1 for token1. Errors when the pair does not hold the given token. */
    private sideOf(token: Token): 0 | 1 {
        invariant(this.involvesToken(token), 'TOKEN')
        return token.equals(this.token0) ? 0 : 1
    }

    /**
     * Returns the amount that swapping `inputAmount` into the pair gives out, and the pair after the swap. Errors with
     * InsufficientReservesError when a reserve is empty, and with InsufficientInputAmountError when the input is too
     * small to give anything out. Errors when the pair does not hold the input's token.
     */
    public getOutputAmount(inputAmount: TokenAmount): PairSwap {
        const outputToken = this.otherToken(inputAmount.token)
        if (this.isEmpty) {
            throw new InsufficientReservesError()
        }
        const inputReserve = this.reserveOf(inputAmount.token)
        const outputReserve = this.reserveOf(outputToken)
        const inputAmountWithFee = JSBI.multiply(inputAmount.raw, _997)
        const numerator = JSBI.multiply(inputAmountWithFee, outputReserve.raw)
        const denominator = JSBI.add(JSBI.multiply(inputReserve.raw, _1000), inputAmountWithFee)
        const outputAmount = new TokenAmount(outputToken, JSBI.divide(numerator, denominator))
        if (JSBI.equal(outputAmount.raw, ZERO)) {
            throw new InsufficientInputAmountError()
        }
        return {
            amount: outputAmount,
            pairAfter: new Pair(inputReserve.add(inputAmount), outputReserve.subtract(outputAmount), this.address),
        }
    }

    /**
     * Returns the amount that has to go in to get `outputAmount` out, rounded up, and the pair after the swap. Errors
     * with InsufficientReservesError when a reserve is empty or holds no more than `outputAmount`. Errors when the pair
     * does not hold the output's token.
     */
    public getInputAmount(outputAmount: TokenAmount): PairSwap {
        const inputToken = this.otherToken(outputAmount.token)
        if (this.isEmpty || JSBI.greaterThanOrEqual(outputAmount.raw, this.reserveOf(outputAmount.token).raw)) {
            throw new InsufficientReservesError()
        }

        const outputReserve = this.reserveOf(outputAmount.token)
        const inputReserve = this.reserveOf(inputToken)
        const numerator = JSBI.multiply(JSBI.multiply(inputReserve.raw, outputAmount.raw), _1000)
        const denominator = JSBI.multiply(JSBI.subtract(outputReserve.raw, outputAmount.raw), _997)
        const inputAmount = new TokenAmount(inputToken, JSBI.add(JSBI.divide(numerator, denominator), ONE))
        return {
            amount: inputAmount,
            pairAfter: new Pair(inputReserve.add(inputAmount), outputReserve.subtract(outputAmount), this.address),
        }
    }

    public getLiquidityMinted(
        totalSupply: TokenAmount,
        tokenAmountA: TokenAmount,
        tokenAmountB: TokenAmount
    ): TokenAmount {
        invariant(totalSupply.token.equals(this.liquidityToken), 'LIQUIDITY')
        const tokenAmounts = Token.sorted(tokenAmountA, tokenAmountB)
        invariant(tokenAmounts[0].token.equals(this.token0) && tokenAmounts[1].token.equals(this.token1), 'TOKEN')

        let liquidity: JSBI
        if (JSBI.equal(totalSupply.raw, ZERO)) {
            liquidity = JSBI.subtract(sqrt(JSBI.multiply(tokenAmounts[0].raw, tokenAmounts[1].raw)), MINIMUM_LIQUIDITY)
        } else {
            const amount0 = JSBI.divide(JSBI.multiply(tokenAmounts[0].raw, totalSupply.raw), this.reserve0.raw)
            const amount1 = JSBI.divide(JSBI.multiply(tokenAmounts[1].raw, totalSupply.raw), this.reserve1.raw)
            liquidity = JSBI.lessThanOrEqual(amount0, amount1) ? amount0 : amount1
        }
        if (!JSBI.greaterThan(liquidity, ZERO)) {
            throw new InsufficientInputAmountError()
        }
        return new TokenAmount(this.liquidityToken, liquidity)
    }

    public getLiquidityValue(
        token: Token,
        totalSupply: TokenAmount,
        liquidity: TokenAmount,
        feeOn = false,
        kLast?: BigintIsh
    ): TokenAmount {
        invariant(this.involvesToken(token), 'TOKEN')
        invariant(totalSupply.token.equals(this.liquidityToken), 'TOTAL_SUPPLY')
        invariant(liquidity.token.equals(this.liquidityToken), 'LIQUIDITY')
        invariant(JSBI.lessThanOrEqual(liquidity.raw, totalSupply.raw), 'LIQUIDITY')

        let totalSupplyAdjusted: TokenAmount
        if (!feeOn) {
            totalSupplyAdjusted = totalSupply
        } else {
            invariant(!!kLast, 'K_LAST')
            const kLastParsed = parseBigintIsh(kLast)
            if (!JSBI.equal(kLastParsed, ZERO)) {
                const rootK = sqrt(JSBI.multiply(this.reserve0.raw, this.reserve1.raw))
                const rootKLast = sqrt(kLastParsed)
                if (JSBI.greaterThan(rootK, rootKLast)) {
                    const numerator = JSBI.multiply(totalSupply.raw, JSBI.subtract(rootK, rootKLast))
                    const denominator = JSBI.add(JSBI.multiply(rootK, FIVE), rootKLast)
                    const feeLiquidity = JSBI.divide(numerator, denominator)
                    totalSupplyAdjusted = totalSupply.add(new TokenAmount(this.liquidityToken, feeLiquidity))
                } else {
                    totalSupplyAdjusted = totalSupply
                }
            } else {
                totalSupplyAdjusted = totalSupply
            }
        }

        return new TokenAmount(
            token,
            JSBI.divide(JSBI.multiply(liquidity.raw, this.reserveOf(token).raw), totalSupplyAdjusted.raw)
        )
    }
}
