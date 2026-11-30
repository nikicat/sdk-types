import invariant from 'tiny-invariant'

import { type EvmAddress, formatEip1191, parseEvmAddress } from '../addresses'
import { ChainId, type Icons } from '../constants'
import { SdkError } from '../errors'
import { type ChainData, type ChainKind, eip1191ChainIdOf, knownTokenData } from '../crosschain/types'
import { type PairAddressOf, pairAddressesOf } from './pairAddresses'
import { Token } from './token'

/**
 * A chain over its own data (ChainData), which is the same in every deployment. A deployment's setup on the chain is on
 * DeployedChain (README.md, "Deployments and chains").
 */
export class Chain {
    public readonly id: ChainId
    public readonly name: string
    /** The URL of the chain's block explorer (`ChainData.explorer`). */
    public readonly explorer: string
    public readonly icons: Icons
    public readonly kind: ChainKind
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

    public constructor(public readonly data: ChainData) {
        this.id = data.id
        this.name = data.name
        this.explorer = data.explorer
        this.icons = data.icons
        this.kind = data.kind
        this.gasToken = new Token(this, { ...data.gasToken, chainId: this.id })
        this.#tokens = new Map(
            knownTokenData(data).map((token) => [token.address, new Token(this, { ...token, chainId: this.id })])
        )
        this.wrappedGasToken = data.wrappedGasToken && this.token(data.wrappedGasToken.address)
        this.pairAddressOf = pairAddressesOf(data)
    }

    /**
     * Returns the address in EIP-55 form. It takes what `parseEvmAddress` takes, and also the chain's own checksum
     * (`EvmChainData.addressChecksum`, README "Addresses"). Errors with InputError when the address is in none of
     * these forms.
     */
    public parseAddress(address: string): EvmAddress {
        return parseEvmAddress(address, eip1191ChainIdOf(this.data))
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

/**
 * The type of an app's plain copy of a chain, such as `{ ...chain, disabled: true }`. Such a copy is not a Chain
 * (README.md, "Upgrading from 0.0.x").
 */
export type ChainMetadata = Pick<Chain, 'id' | 'name' | 'explorer' | 'icons' | 'kind' | 'disabled' | 'swappable'>
