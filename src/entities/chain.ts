import invariant from 'tiny-invariant'

import {
    type AccountAddressOf,
    type EvmAddress,
    formatEip1191,
    parseBtcAddress,
    parseEvmAddress,
    parseOtherAddress,
    parseSolanaAddress,
    parseTonAddress,
    parseTronAddress,
    type TokenAddress,
    tronToEvmAddress,
} from '../addresses'
import { ChainId, type Icons } from '../constants'
import { SdkError } from '../errors'
import { type ChainData, type ChainKind, eip1191ChainIdOf, knownTokenData } from '../crosschain/types'
import { type PairAddressOf, pairAddressesOf } from './pairAddresses'
import { Token } from './token'

/**
 * A chain over its own data, which is the same in every deployment. A deployment's setup on the chain is on
 * DeployedChain (README, "Deployments and chains"). `K` is the chain's kind, so that `parseAccountAddress` gives the
 * address type of that kind (README, "Addresses").
 */
export class Chain<K extends ChainKind = ChainKind> {
    public readonly id: ChainId
    public readonly name: string
    /** The URL of the chain's block explorer (`ChainData.explorer`). */
    public readonly explorer: string
    public readonly icons: Icons
    public readonly kind: K
    /**
     * @deprecated Always false. Whether an app shows a chain as out of service is the app's to keep, in its own chain
     * type (svc-symbiosis-api task rdyrn, State).
     */
    public readonly disabled: boolean = false
    /**
     * @deprecated Always true. Whether an app offers a chain for swaps is the app's to keep, in its own chain type
     * (svc-symbiosis-api task rdyrn, State).
     */
    public readonly swappable: boolean = true

    /** The token that pays for gas, such as ETH or BNB. */
    public readonly gasToken: Token<this>
    /** The wrapped gas token, such as WETH, WBNB or WTRX. */
    public readonly wrappedGasToken?: Token<this>
    private readonly pairAddressOf: PairAddressOf
    // Private, so that a copy or JSON of the chain leaves its tokens out.
    readonly #tokens: Map<EvmAddress, Token<this>>

    public constructor(public readonly data: ChainData & { readonly kind: K }) {
        this.id = data.id
        this.name = data.name
        this.explorer = data.explorer
        this.icons = data.icons
        this.kind = data.kind
        this.gasToken = new Token(this, data.gasToken)
        this.#tokens = new Map(knownTokenData(data).map((token) => [token.address, new Token(this, token)]))
        this.wrappedGasToken = data.wrappedGasToken && this.token(data.wrappedGasToken.address)
        this.pairAddressOf = pairAddressesOf(data)
    }

    public isKind<Kinds extends ChainKind>(...kinds: Kinds[]): this is this & Chain<Kinds> {
        return (kinds as readonly ChainKind[]).includes(this.kind)
    }

    /**
     * Returns the address of an account on the chain, in the canonical form of the chain's kind (README, "Addresses").
     * Errors with InputError when `address` is not an address of the chain's kind.
     */
    public parseAccountAddress<Kind extends K>(this: Chain<Kind>, address: string): AccountAddressOf[Kind] {
        return accountAddressParsers[this.kind](this, address)
    }

    /**
     * Returns what `chain.parseEvmAddress` returns, and errors as it does.
     *
     * @deprecated Use `chain.parseEvmAddress` for an EVM address, such as a deployment's contract, and
     * `chain.parseAccountAddress` for an account's address (README, "Upgrading from 0.1").
     */
    public parseAddress(address: string): EvmAddress {
        return this.parseEvmAddress(address)
    }

    /**
     * Returns the given EVM address in EIP-55 form, on a chain of any kind. It takes what the free `parseEvmAddress`
     * takes, and also the chain's own checksum (`EvmChainData.addressChecksum`, README "Addresses"). Errors with
     * InputError when the address is in none of these forms.
     */
    public parseEvmAddress(address: string): EvmAddress {
        return parseEvmAddress(address, eip1191ChainIdOf(this.data))
    }

    /**
     * Returns a token's address on the chain in EVM form, or the empty address of a gas token unchanged. On a Tron
     * chain, it takes a Tron address (README, "Addresses"). Errors with InputError when `address` is neither empty nor
     * a token's address of the chain's kind.
     */
    public parseTokenAddress(address: string): TokenAddress {
        if (address === '') return address
        return this.kind === 'tron' ? tronToEvmAddress(parseTronAddress(address)) : this.parseEvmAddress(address)
    }

    /**
     * Returns the address in the chain's own spelling, for display: EIP-1191 on a chain whose addresses take it
     * (`EvmChainData.addressChecksum`), else EIP-55 (README, "Addresses").
     */
    public formatAddress(address: EvmAddress): string {
        const eip1191ChainId = eip1191ChainIdOf(this.data)
        return eip1191ChainId === undefined ? address : formatEip1191(address, eip1191ChainId)
    }

    /** Returns the chain's tokens that its data lists, in the order of knownTokenData. */
    public knownTokens(): Token<this>[] {
        return [...this.#tokens.values()]
    }

    /** Returns the chain's token at the address, or undefined when the chain's data does not list one. */
    public findToken(address: EvmAddress): Token<this> | undefined {
        return this.#tokens.get(address)
    }

    /** Returns the chain's token at the address. Errors when the chain's data does not list one. */
    public token(address: EvmAddress): Token<this> {
        const token = this.findToken(address)
        if (!token) throw new SdkError(`Chain ${this.id} has no token ${address} in its data`)
        return token
    }

    /**
     * Returns the address of this chain's Uniswap V2 pair of the two tokens, in either order. Errors when either token
     * is on another chain, and as PairAddressOf does.
     */
    public pairAddress(tokenA: Token, tokenB: Token): EvmAddress {
        invariant(tokenA.chainId === this.id && tokenB.chainId === this.id, 'CHAIN_ID')
        return this.pairAddressOf(tokenA.address, tokenB.address)
    }
}

// The parser of each kind's account addresses. Its type checks each parser's result against AccountAddressOf.
const accountAddressParsers: { [Kind in ChainKind]: (chain: Chain<Kind>, address: string) => AccountAddressOf[Kind] } =
    {
        evm: (chain, address) => chain.parseEvmAddress(address),
        quai: (chain, address) => chain.parseEvmAddress(address),
        perp: (chain, address) => chain.parseEvmAddress(address),
        tron: (_chain, address) => parseTronAddress(address),
        ton: (_chain, address) => parseTonAddress(address),
        btc: (chain, address) => parseBtcAddress(address, chain.data.btcNetwork),
        solana: (_chain, address) => parseSolanaAddress(address),
        other: (chain, address) => parseOtherAddress(address, chain.id),
    }

/**
 * The type of an app's plain copy of a chain, such as `{ ...chain, disabled: true }`. Such a copy is not a Chain
 * (README.md, "Upgrading from 0.0.x").
 */
export type ChainMetadata = Pick<Chain, 'id' | 'name' | 'explorer' | 'icons' | 'kind' | 'disabled' | 'swappable'>
