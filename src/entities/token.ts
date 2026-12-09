import JSBI from 'jsbi'
import invariant from 'tiny-invariant'

import {
    type Address,
    type EvmAddress,
    formatTonAddress,
    type SolanaAddress,
    type TokenAddress,
    type TonAddress,
    validateAndParseAddress,
} from '../addresses'
import type { Icons } from '../constants'
import { ChainId, SolidityType } from '../constants'
import { type TokenAttributes, type TokenAttributesInput, tokenAttributesSchema } from '../crosschain/types'
import { InputError, SdkError } from '../errors'
import { validateSolidityTypeInstance } from '../utils'
import type { Chain } from './chain'
import { getChainById } from './chainList'
import { chainTable } from './chainTable'
import { addressSortsBefore } from './pairAddresses'

export type TokenConstructor = {
    name?: string
    symbol?: string
    address: Address
    decimals: number
    chainId: ChainId
    chainFromId?: ChainId
    icons?: Icons
    userToken?: boolean
    deprecated?: boolean
    origin?: string
    attributes?: TokenAttributesInput
}

/** The params of a token built on a chain. The token's chain id is the chain's, so `chainId` may be left out. */
export type TokenOnChainConstructor = Omit<TokenConstructor, 'chainId'> & { chainId?: ChainId }

/**
 * A fungible token on its chain. `C` says what is known of the chain. A token built on a chain
 * (`new Token(chain, params)`) is a `Token<Chain>` or a `TokenOnDeployedChain`, and its `chain` is always set. A plain
 * `Token` is any token (svc-symbiosis-api task rdyrn, step 2d).
 */
export class Token<C extends Chain | undefined = Chain | undefined> {
    public readonly decimals: number
    public readonly symbol?: string
    public readonly name?: string
    public readonly chainId: ChainId
    public readonly address: TokenAddress
    public readonly icons?: Icons
    public readonly chainFromId?: ChainId
    public readonly userToken?: boolean
    public readonly deprecated: boolean
    public readonly attributes?: TokenAttributes

    // A chain holds its tokens, and each token holds its chain. The field is private so that copies and JSON leave
    // this cycle out.
    readonly #chain: C

    /**
     * Errors with SdkError when `params.chainId` is given and is not `chain.id`. Errors with InputError when
     * `params.address` is not a token address of the chain's kind (`Chain.parseTokenAddress`), or when an attribute is
     * not an address of its kind. Also errors when `params.decimals` is not a uint8.
     */
    constructor(chain: C & {}, params: TokenOnChainConstructor)
    /**
     * @deprecated Pass the token's chain (`new Token(chain, params)`). Without it, the token takes its chain from the
     * chain catalogue (`ChainCatalogue.shipped().findChain(params.chainId)`).
     */
    constructor(params: TokenConstructor)
    constructor(...args: [Chain, TokenOnChainConstructor] | [TokenConstructor]) {
        const [chain, params] =
            args.length === 2 ? [args[0], paramsOnChain(...args)] : [getChainById(args[0].chainId), args[0]]
        // Without a chain, C is the default, which allows undefined.
        this.#chain = chain as C
        validateSolidityTypeInstance(JSBI.BigInt(params.decimals), SolidityType.uint8)

        this.decimals = params.decimals
        this.symbol = params.symbol
        this.name = params.name
        this.chainId = params.chainId
        this.icons = params.icons
        this.chainFromId = params.chainFromId
        this.userToken = params.userToken
        this.deprecated = !!params.deprecated
        this.attributes = params.attributes && tokenAttributes(params.attributes)

        this.address = chain ? chain.parseTokenAddress(params.address) : validateAndParseAddress(params.address)
    }

    public toString(): string {
        return `${this.symbol || this.name || this.address}@${this.chainId}`
    }

    /**
     * The token's contract as an EVM address, or undefined when the token has the empty address: a chain's gas token,
     * and a TON or Solana token whose address is only in its attributes.
     */
    public get evmContract(): EvmAddress | undefined {
        return this.address === '' ? undefined : this.address
    }

    public get isNative(): boolean {
        return !this.evmContract && !this.attributes?.ton && !this.attributes?.solana
    }

    /**
     * Returns the token that pools hold for this one. That is the chain's wrapped gas token when this token is native
     * (`isNative`) and the chain has one. Otherwise it is the token itself, such as Metis's gas token, which is a
     * contract.
     */
    public get wrapped(): Token<C> {
        // The chain builds its wrapped gas token on itself, so it is a Token<C>. TypeScript cannot see that while C may
        // be undefined. The cast goes away with the deprecated `new Token(params)` (rdyrn, step 5).
        return ((this.isNative && this.#chain?.wrappedGasToken) || this) as Token<C>
    }

    /**
     * Returns the chain's gas token when this token is the chain's wrapped gas token (the reverse of `wrapped`).
     * Otherwise it is the token itself.
     */
    public get unwrapped(): Token<C> {
        const chain = this.#chain
        // As in `wrapped`: the chain builds its gas token on itself.
        return (chain?.wrappedGasToken?.equals(this) ? chain.gasToken : this) as Token<C>
    }

    /** Returns true if the two tokens have the same chain id and address. */
    public equals(other: Token): boolean {
        if (this === other) {
            return true
        }
        return this.chainId === other.chainId && this.address === other.address
    }

    /**
     * Checks whether this token's address sorts before the other's. Errors when the tokens have the same address or
     * are on different chains.
     */
    public sortsBefore(other: Token): boolean {
        invariant(this.chainId === other.chainId, 'CHAIN_IDS')
        invariant(this.address !== other.address, 'ADDRESSES')
        return addressSortsBefore(this.address, other.address)
    }

    /**
     * Returns the two tokens, or the two amounts of tokens, sorted by the tokens' addresses (sortsBefore). Errors when
     * the tokens have the same address or are on different chains.
     */
    public static sorted<T extends Token | { readonly token: Token }>(a: T, b: T): [T, T] {
        const tokenOf = (x: T): Token => (x instanceof Token ? x : (x as { readonly token: Token }).token)
        return tokenOf(a).sortsBefore(tokenOf(b)) ? [a, b] : [b, a]
    }

    get isSynthetic() {
        return !!this.chainFromId
    }

    /** Undefined only for a token built without its chain (deprecated) on a chain that sdk-types does not know. */
    get chain(): C {
        return this.#chain
    }

    /**
     * @deprecated Take the chain from a Deployment (`deployment.findChain(chainFromId)` for a synthetic), or use the
     * synthetic's `original` (SyntheticToken).
     */
    get chainFrom(): Chain | undefined {
        return getChainById(this.chainFromId)
    }

    /**
     * Returns the token's contract on TON. The token's `address` stands in for it in EVM form (README, "Deployments and
     * chains"). Errors when the token has none.
     */
    get tonContract(): TonAddress {
        if (!this.attributes?.ton) {
            throw new Error(`${this.name} has no ton address`)
        }
        return this.attributes.ton
    }

    /**
     * Returns the token's contract on TON in the bounceable user-friendly form (`EQ…`). Errors when the token has none.
     *
     * @deprecated Use `token.tonContract`, and `formatTonAddress` where the address is shown or sent
     * (README, "Upgrading from 0.1").
     */
    get tonAddress(): string {
        return formatTonAddress(this.tonContract, { bounceable: true })
    }

    /** Returns the token's address on Solana. Errors when the token has none. */
    get solAddress(): SolanaAddress {
        if (!this.attributes?.solana) {
            throw new Error(`${this.name} has no solana address`)
        }
        return this.attributes.solana
    }
}

function paramsOnChain(chain: Chain, params: TokenOnChainConstructor): TokenConstructor {
    if (params.chainId !== undefined && params.chainId !== chain.id) {
        throw new SdkError(`A token of chain ${params.chainId} cannot be built on chain ${chain.id}`)
    }
    return { ...params, chainId: chain.id }
}

// Errors with InputError, not the schema's ZodError, when an attribute is not an address of its kind.
function tokenAttributes(input: TokenAttributesInput): TokenAttributes {
    const parsed = tokenAttributesSchema.safeParse(input)
    if (!parsed.success) throw new InputError(parsed.error.issues[0].message)
    return parsed.data
}

/** @deprecated Use `token.equals(other)`. */
export function tokenEquals(tokenA: Token, tokenB: Token): boolean {
    return tokenA.equals(tokenB)
}

/** @deprecated Use the chain's kind instead (`token.chain?.kind === 'tron'`). */
export function isTronToken(token: Token): boolean {
    return token.chain?.kind === 'tron'
}

/**
 * Checks whether a chain sdk-types knows has no wrapped gas token (its WETH entry is a placeholder). False for a chain
 * it does not know.
 * @deprecated Use the chain's `wrappedGasToken`, which is undefined on a chain without one. Take the chain from a
 * deployment (`deployment.findChain(id)`), or from the catalogue of every known chain
 * (`ChainCatalogue.shipped().findChain(id)`).
 */
export function isFakeWETH(chainId: ChainId): boolean {
    const chain = getChainById(chainId)
    return chain !== undefined && chain.wrappedGasToken === undefined
}

/**
 * On a chain without a wrapped gas token, the entry is a placeholder token with no address and no decimals.
 * @deprecated Use the chain's `wrappedGasToken`, which is undefined where this table gives a placeholder. Take the
 * chain from a deployment (`deployment.chain(id)`), or from the catalogue of every known chain
 * (`ChainCatalogue.shipped().chain(id)`).
 */
export const WETH = chainTable((chain) => chain.wrappedGasToken ?? new Token(chain, { address: '', decimals: 0 }))
