import { describe, expect, expectTypeOf, it } from 'vitest'
import type { EvmAddressText } from '../addresses'
import { ChainId } from '../constants'
import { NoTransitTokenError } from '../errors'
import { Symbiosis } from './symbiosis'

describe('Symbiosis chain override', () => {
    it('replaces the spare RPCs when the override lists them', () => {
        const symbiosis = new Symbiosis('mainnet', 'test', {
            chains: [
                {
                    id: ChainId.TRON_MAINNET,
                    rpc: 'https://tron-rpc.publicnode.com',
                    spareRpcs: ['https://api.trongrid.io'],
                },
            ],
        })

        const chainConfig = symbiosis.chainConfig(ChainId.TRON_MAINNET)
        expect(chainConfig.rpc).toBe('https://tron-rpc.publicnode.com')
        expect(chainConfig.spareRpcs).toEqual(['https://api.trongrid.io'])
    })

    it('keeps the configured spare RPCs when the override has none', () => {
        const configured = new Symbiosis('mainnet', 'test').chainConfig(ChainId.SEI_EVM_MAINNET).spareRpcs

        const symbiosis = new Symbiosis('mainnet', 'test', {
            chains: [{ id: ChainId.SEI_EVM_MAINNET, rpc: 'https://evm-rpc.sei-apis.com' }],
        })

        expect(configured?.length).toBeGreaterThan(0)
        expect(symbiosis.chainConfig(ChainId.SEI_EVM_MAINNET).spareRpcs).toEqual(configured)
    })
})

describe('Symbiosis transit tokens', () => {
    const symbiosis = new Symbiosis('mainnet', 'test')
    const chainIds = symbiosis.chains().map((chain) => chain.id)

    it('gives the pairs of transit tokens that differ, within the routing limits', () => {
        const pool = (address: string) => {
            const found = symbiosis.config.omniPools.find((poolConfig) => poolConfig.address === address)
            if (!found) throw new Error(`no pool ${address}`)
            return found
        }
        const stablePool = pool('0xC3255E317481B95A3e61844c274dE8BAF8eDF397')
        const wethPool = pool('0x2d877Fe148dBCB056Bf71ED5232E8d580195c0f1')
        const bnbPool = pool('0x095B362957B3E3638AE1eb7A957f392cD3Dc3c7C')
        const usdcEth = symbiosis.transitToken(ChainId.ETH_MAINNET, stablePool)
        const usdcBsc = symbiosis.transitToken(ChainId.BSC_MAINNET, stablePool)
        const wethEth = symbiosis.transitToken(ChainId.ETH_MAINNET, wethPool)
        const wethArbitrum = symbiosis.transitToken(ChainId.ARBITRUM_MAINNET, wethPool)
        const wbnbBsc = symbiosis.transitToken(ChainId.BSC_MAINNET, bnbPool)
        const ethereum = symbiosis.chains().find((chain) => chain.id === ChainId.ETH_MAINNET)
        if (!ethereum) throw new Error('no Ethereum')
        const cases = [
            { poolConfig: stablePool, tokenIn: usdcEth, tokenOut: usdcBsc, expected: ['USDC@1 > USDC@56'] },
            {
                poolConfig: stablePool,
                tokenIn: usdcEth,
                tokenOut: usdcBsc,
                disableSrcChainRouting: true,
                disableDstChainRouting: true,
                expected: ['USDC@1 > USDC@56'],
            },
            { poolConfig: stablePool, tokenIn: usdcEth, tokenOut: usdcEth, expected: [] },
            { poolConfig: stablePool, tokenIn: wethEth, tokenOut: usdcBsc, expected: ['USDC@1 > USDC@56'] },
            {
                poolConfig: stablePool,
                tokenIn: wethEth,
                tokenOut: usdcBsc,
                disableSrcChainRouting: true,
                expected: [],
            },
            { poolConfig: stablePool, tokenIn: usdcEth, tokenOut: wbnbBsc, expected: ['USDC@1 > USDC@56'] },
            {
                poolConfig: stablePool,
                tokenIn: usdcEth,
                tokenOut: wbnbBsc,
                disableDstChainRouting: true,
                expected: [],
            },
            {
                poolConfig: wethPool,
                tokenIn: ethereum.gasToken,
                tokenOut: wethArbitrum,
                disableSrcChainRouting: true,
                disableDstChainRouting: true,
                expected: ['WETH@1 > WETH@42161'],
            },
        ]
        for (const { expected, ...params } of cases) {
            const { tokenIn, tokenOut, disableSrcChainRouting = false, disableDstChainRouting = false } = params
            const combinations = symbiosis.getTransitCombinations(params)
            expect(
                combinations.map(({ transitTokenIn, transitTokenOut }) => `${transitTokenIn} > ${transitTokenOut}`),
                `${tokenIn} to ${tokenOut}, routing off: ${disableSrcChainRouting}, ${disableDstChainRouting}`
            ).toEqual(expected)
        }
    })

    it('gives the first transit token off the pool’s chain, and the chain’s first token on it', () => {
        for (const poolConfig of symbiosis.config.omniPools) {
            for (const id of chainIds) {
                const transit = symbiosis.transitTokens(id, poolConfig)
                if (id === poolConfig.chainId) {
                    expect(symbiosis.transitToken(id, poolConfig).symbol).toBe('WSIS')
                } else if (transit.length > 0) {
                    expect(symbiosis.transitToken(id, poolConfig)).toBe(transit[0])
                } else {
                    expect(() => symbiosis.transitToken(id, poolConfig)).toThrow(/Cannot find/)
                }
            }
        }
    })

    it('gives the transit tokens in the order of the chain’s tokens', () => {
        const deployment = symbiosis.deployment
        for (const pool of deployment.omniPools()) {
            for (const chain of deployment.chains()) {
                const inPool = chain
                    .tokens()
                    .filter((token) => token.canTransit && deployment.omniPoolOf(token) === pool)
                expect(symbiosis.transitTokens(chain.id, pool)).toEqual(inPool)
            }
        }
    })

    it('can be extended with Object.assign under any name, as 0.0.x consumers do', () => {
        const extended = Object.assign(new Symbiosis('mainnet', 'test'), { omniPool: () => 0, ownTokens: () => 0 })
        expectTypeOf(extended).not.toBeNever()
        expect(extended.omniPool()).toBe(0)
    })

    it('finds a pool by its address in any case, as 0.0.x did', () => {
        const [poolConfig] = symbiosis.config.omniPools
        const address: EvmAddressText = `0x${poolConfig.address.slice(2).toLowerCase()}`
        const lower = { ...poolConfig, address }
        expect(symbiosis.transitTokens(ChainId.BSC_MAINNET, lower)).toEqual(
            symbiosis.transitTokens(ChainId.BSC_MAINNET, poolConfig)
        )
        expect(symbiosis.transitToken(ChainId.BSC_MAINNET, lower)).toBe(
            symbiosis.transitToken(ChainId.BSC_MAINNET, poolConfig)
        )
    })

    it('errors with NoTransitTokenError for a pool the deployment does not have', () => {
        const [poolConfig] = symbiosis.config.omniPools
        const missing = { ...poolConfig, chainId: ChainId.BSC_MAINNET }
        expect(() => symbiosis.transitTokens(ChainId.ETH_MAINNET, missing)).toThrow(NoTransitTokenError)
        expect(() => symbiosis.transitToken(ChainId.ETH_MAINNET, missing)).toThrow(NoTransitTokenError)
    })
})
