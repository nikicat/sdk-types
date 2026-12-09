import { describe, expect, expectTypeOf, it } from 'vitest'

import type { EvmAddress } from '../addresses'
import { ChainId } from '../constants'
import { Deployment, type DeployedChain } from '../crosschain/deployment'
import { InputError } from '../errors'
import type { DeployedToken } from '../crosschain/deployedToken'
import { TokenAmount } from './fractions'
import { getChainById } from './chainList'
import type { Chain } from './chain'
import { Token } from './token'

const USDC = {
    chainId: ChainId.ETH_MAINNET,
    address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    decimals: 6,
} as const
const ethereum = Deployment.named('mainnet').chain(ChainId.ETH_MAINNET)
const TON_FRIENDLY = 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs'
const TON_USDT = {
    address: '0x9328Eb759596C38a25f59028B146Fecdc3621Dfe',
    decimals: 6,
    attributes: { ton: TON_FRIENDLY },
} as const
const tonChain = Deployment.named('mainnet').chain(ChainId.TON_MAINNET)

// The types are checked by tsc; each test also checks the value they describe.
describe('a token knows its chain', () => {
    it('as a deployed chain, when built on one', () => {
        const usdc = new Token(ethereum, USDC)
        expectTypeOf(usdc.chain).toEqualTypeOf<DeployedChain>()
        expect(usdc.chain).toBe(ethereum)
    })

    it("as a chain's own gas tokens, wrapped or not, and their amounts", () => {
        expectTypeOf(ethereum.gasToken).toEqualTypeOf<Token<DeployedChain>>()
        expectTypeOf(ethereum.gasToken.wrapped.chain).toEqualTypeOf<DeployedChain>()
        const weth = new TokenAmount(ethereum.gasToken, '1').wrapped
        expectTypeOf(weth.token.chain).toEqualTypeOf<DeployedChain>()
        // what Token.wrapped's cast relies on
        expect(ethereum.gasToken.chain).toBe(ethereum)
        expect(ethereum.wrappedGasToken?.chain).toBe(ethereum)
        expect(weth.token).toBe(ethereum.wrappedGasToken)
        const eth = weth.unwrapped
        expectTypeOf(eth.token.chain).toEqualTypeOf<DeployedChain>()
        expect(eth.token).toBe(ethereum.gasToken)
        expect(eth.raw.toString()).toBe(weth.raw.toString())
        const other = ethereum.tokens().find((token) => token !== ethereum.wrappedGasToken)
        expect(other?.unwrapped).toBe(other)
    })

    it("as a deployment's token", () => {
        const [token] = ethereum.tokens()
        expectTypeOf(token).toExtend<Token<DeployedChain>>()
        expectTypeOf(token.chain).toEqualTypeOf<DeployedChain>()
    })

    it('as a plain chain, when built on one', () => {
        const plain = getChainById(ChainId.ETH_MAINNET)!
        const usdc = new Token(plain, USDC)
        expectTypeOf(usdc.chain).toEqualTypeOf<Chain>()
        expect(usdc.chain).toBe(plain)
    })

    it("and takes the chain's id, when built on one without a chain id", () => {
        const usdc = new Token(ethereum, { address: USDC.address, decimals: 6, symbol: 'USDC' })
        expect(usdc.chainId).toBe(ethereum.id)
        expect(usdc.equals(new Token(ethereum, USDC))).toBe(true)
    })

    it('maybe not, when built without one (deprecated)', () => {
        const usdc = new Token(USDC)
        expectTypeOf(usdc).toEqualTypeOf<Token>()
        expectTypeOf(usdc.chain).toEqualTypeOf<Chain | undefined>()
        expect(usdc.chain?.id).toBe(ChainId.ETH_MAINNET)
    })

    it('and goes wherever a plain Token is taken', () => {
        expectTypeOf<Token<DeployedChain>>().toExtend<Token>()
        expectTypeOf<DeployedToken>().toExtend<Token>()
        expectTypeOf<TokenAmount<Token<DeployedChain>>>().toExtend<TokenAmount>()
        expectTypeOf<Token>().not.toExtend<Token<Chain>>()
        expectTypeOf<Token<Chain>>().not.toExtend<Token<DeployedChain>>()
        expect(new Token(USDC).equals(new Token(ethereum, USDC))).toBe(true)
    })
})

describe('a token of a chain sdk-types does not know', () => {
    const unknown = { ...USDC, chainId: 999_999_999 as ChainId }

    it('has its address checksummed by EIP-55, and keeps an empty one', () => {
        expect(new Token(unknown).chain).toBeUndefined()
        const lowercase = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48'
        expect(new Token({ ...unknown, address: lowercase }).address).toBe(USDC.address)
        expect(new Token({ ...unknown, address: '' }).address).toBe('')
    })

    it('errors on an address that is not 0x', () => {
        expect(() => new Token({ ...unknown, address: 'not an address' })).toThrow(InputError)
    })
})

describe("a token's EVM contract", () => {
    it('is its address, typed, when it has one', () => {
        const usdc = new Token(ethereum, USDC)
        expectTypeOf(usdc.evmContract).toEqualTypeOf<EvmAddress | undefined>()
        expect(usdc.evmContract).toBe(USDC.address)
    })

    it("is undefined for the chain's gas token", () => {
        expect(ethereum.gasToken.evmContract).toBeUndefined()
    })
})

describe("a token's attributes", () => {
    it('are parsed when the token is built, and a bad one errors with InputError', () => {
        const usdt = new Token(tonChain, TON_USDT)
        expect(usdt.tonContract).toMatch(/^0:[0-9a-f]{64}$/)
        expect(() => new Token(tonChain, { ...TON_USDT, attributes: { ton: TON_FRIENDLY.slice(1) } })).toThrow(
            new InputError(`${TON_FRIENDLY.slice(1)} is not a valid address.`)
        )
    })
})

describe('Token.tonAddress (deprecated)', () => {
    it('gives the bounceable user-friendly form, as 0.1 did', () => {
        const usdt = new Token(tonChain, TON_USDT)
        expect(usdt.tonAddress).toBe(TON_FRIENDLY)
    })
})
