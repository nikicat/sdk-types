import { getAddress } from '@ethersproject/address'
import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'

import { ChainId } from '../constants'
import { Token } from '../entities'
import { chainData } from './chainData'
import { beta, dev, mainnet, parseConfigName, testnet } from './config'
import { SdkError } from '../errors'
import { ConfigCache, Deployment, shippedChainTable } from './deployment'
import { SyntheticToken } from './deployedToken'
import { Symbiosis } from './symbiosis'
import { configCacheDataSchema, parseConfigCacheData } from './config/cache/types'
import { hardhatAddresses, LOCAL, localChainData } from '../testing/localChain.fixture'
import { zodIssues } from '../testing/zodIssues.fixture'
import {
    type ChainConfigInput,
    type ConfigCacheDataInput,
    type ConfigInput,
    configSchema,
    type EvmAddressText,
    type TokenDataInput,
    type TokenReferenceInput,
} from './types'

const [LOCAL_WETH, OTHER_LOCAL_WETH] = hardhatAddresses
const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'
const DAI = '0x6B175474E89094C44Da98b954EedeAC495271d0F'
const POOL_A = '0x6148FD6C649866596C3d8a971fC313E5eCE84882'
const POOL_B = '0x2d877Fe148dBCB056Bf71ED5232E8d580195c0f1'

// A synthetic on the local chain of a real token on it.
const synthetic = (address: EvmAddressText, originalAddress: EvmAddressText) => ({
    chainId: LOCAL,
    address,
    symbol: `s${address.slice(2, 6)}`,
    chainFromId: LOCAL,
    original: { address: originalAddress },
})
// A synthetic on the local chain of a synthetic on it.
const syntheticOfSynthetic = (address: EvmAddressText, originalAddress: EvmAddressText) => ({
    ...synthetic(address, originalAddress),
    original: { address: originalAddress, chainFromId: LOCAL },
})
const pool = (address: EvmAddressText, tokenAddresses: EvmAddressText[]) => ({
    chainId: LOCAL,
    address,
    oracle: address,
    generalPurpose: true,
    coinGeckoId: 'weth' as const,
    tokens: tokenAddresses.map((tokenAddress, index) => ({ index, address: tokenAddress })),
})
const lower = (address: EvmAddressText): EvmAddressText => `0x${address.slice(2).toLowerCase()}`
// A deployment of one local chain, built from plain data as a test writes it.
// Its chain's tokens are WETH at `wethAddress` and DAI. The config's tokens are `stables`, and `data` is its config
// cache data, with no synthetics or pools unless given.
const localDeployment = (
    wethAddress: EvmAddressText,
    {
        stables = [{ address: wethAddress, symbol: 'WETH' }],
        data = {},
    }: { stables?: ChainConfigInput['stables']; data?: Partial<ConfigCacheDataInput> } = {}
) => {
    // WETH is the chain's wrapped gas token (localChainData).
    const tokens: TokenDataInput[] = [{ address: DAI, decimals: 18, symbol: 'DAI' }]
    const chain = localChainData(wethAddress, { tokens })
    const config: ConfigInput = {
        ...dev,
        omniPools: [],
        btcConfigs: [],
        chains: [{ ...dev.chains[0], id: LOCAL, chain, rpc: 'http://127.0.0.1:8545', stables }],
    }
    return new Deployment(config, { tokens: [], omniPools: [], ...data })
}

describe('Deployment', () => {
    it('gives the shipped deployments’ chains with their configs', () => {
        const eth = Deployment.named('mainnet').chain(ChainId.ETH_MAINNET)
        const parsed = Deployment.named('mainnet').config.chains
        expect(eth.config).toBe(parsed.find((chainConfig) => chainConfig.id === ChainId.ETH_MAINNET))
        expect(eth.name).toBe('Ethereum')
        expect(Deployment.named('mainnet').chains()).toHaveLength(mainnet.chains.length)
        expect(() => Deployment.named('mainnet').chain(LOCAL)).toThrow()
        expect(Deployment.named('mainnet').findChain(LOCAL)).toBeUndefined()
    })

    it('serves a test’s own chain, and two deployments of one chain id keep their own data', () => {
        const first = localDeployment(LOCAL_WETH)
        const second = localDeployment(OTHER_LOCAL_WETH)
        expect(first.chain(LOCAL).gasToken.wrapped.address).toBe(LOCAL_WETH)
        expect(second.chain(LOCAL).gasToken.wrapped.address).toBe(OTHER_LOCAL_WETH)
        expect(first.tokens().map((token) => token.address)).toEqual([LOCAL_WETH])
        expect(first.chain(LOCAL).config.rpc).toBe('http://127.0.0.1:8545')
    })

    it('makes its tokens with its own chains', () => {
        const deployment = localDeployment(LOCAL_WETH)
        const [token] = deployment.tokens()
        expect(token.chain).toBe(deployment.chain(LOCAL))
        expect(
            Deployment.named('mainnet')
                .tokens()
                .every((token) => token.chain === Deployment.named('mainnet').chain(token.chainId))
        ).toBe(true)
    })

    it('errors for a chain config that holds another chain’s data', () => {
        const config: ConfigInput = { ...dev, chains: [{ ...dev.chains[0], chain: chainData(ChainId.ETH_MAINNET) }] }
        expect(() => new Deployment(config, Deployment.named('dev').cacheData)).toThrow(/holds the data of chain/)
    })

    it('gives the shipped deployments by name, and errors for another name', () => {
        expect(Deployment.named('mainnet').config).toEqual(configSchema.parse(mainnet))
        expect(Deployment.named('beta').config).toEqual(configSchema.parse(beta))
        expect(() => Deployment.named('staging' as 'mainnet')).toThrow(/Unknown config name/)
    })

    it('parses a shipped deployment’s name, and errors listing the shipped names for another', () => {
        expect(parseConfigName('beta')).toBe('beta')
        expect(() => parseConfigName('staging')).toThrow(/The shipped ones are dev, testnet, beta, mainnet/)
        expect(() => parseConfigName(undefined)).toThrow(/Unknown config name/)
    })

    it('holds mainnet’s value in a table by chain id where several shipped deployments have the chain', () => {
        const ethereum = (name: 'beta' | 'mainnet') => Deployment.named(name).chain(ChainId.ETH_MAINNET).config
        expect(ethereum('beta')).not.toBe(ethereum('mainnet'))
        expect(shippedChainTable((chainConfig) => chainConfig)[ChainId.ETH_MAINNET]).toBe(ethereum('mainnet'))
    })

    it('gives its own token for any token of the same chain, address and chainFromId', () => {
        const deployment = Deployment.named('mainnet')
        for (const token of deployment.tokens()) {
            const copy = new Token(deployment.chain(token.chainId), token)
            const first = deployment
                .tokens()
                .find((other) => other.equals(token) && other.chainFromId === token.chainFromId)
            expect(deployment.token(copy)).toBe(first)
        }
        const eth = deployment.chain(ChainId.ETH_MAINNET)
        expect(deployment.token(eth.gasToken)).toBeDefined()
    })

    it('links each synthetic and its original both ways, synthetics of synthetics too', () => {
        const deployment = Deployment.named('mainnet')
        for (const token of deployment.tokens()) {
            if (!(token instanceof SyntheticToken)) continue
            expect(token.original.chainId).toBe(token.chainFromId)
            expect(token.original.synthetics).toContain(token)
        }
        const sisOnBsc = deployment
            .tokens()
            .find(
                (token) =>
                    token instanceof SyntheticToken && token.chainId === ChainId.BSC_MAINNET && token.symbol === 'SIS'
            )
        expect(sisOnBsc).toBeDefined()
        expect(sisOnBsc!.syntheticOn(ChainId.SYMBIOSIS_MAINNET)?.symbol).toBe('sSIS')
    })

    it('gives each token its underlying token: a synthetic’s original, one step back; any other token, itself', () => {
        const deployment = Deployment.named('mainnet')
        for (const token of deployment.tokens()) {
            expect(token.underlying).toBe(token instanceof SyntheticToken ? token.original : token)
        }
        const sisOnBsc = deployment
            .tokens()
            .find((token) => token.isSynthetic && token.chainId === ChainId.BSC_MAINNET && token.symbol === 'SIS')!
        const sSis = sisOnBsc.syntheticOn(ChainId.SYMBIOSIS_MAINNET)!
        expect(sSis.underlying).toBe(sisOnBsc)
    })

    it.each([
        ['mainnet', mainnet],
        ['beta', beta],
        ['testnet', testnet],
        ['dev', dev],
    ] as const)('keeps the deprecated new ConfigCache(data, config): %s gives the shipped tokens', (name, config) => {
        const shipped = Deployment.named(name)
        const infos = (tokens: Token[]) => tokens.map((token) => (token as SyntheticToken).info)
        expect(infos(new ConfigCache(shipped.cacheData, config).tokens())).toEqual(infos(shipped.tokens()))
    })

    it('errors for the deprecated new ConfigCache(data) without its config', () => {
        const data = Deployment.named('mainnet').cacheData
        expect(() => new (ConfigCache as new (data: unknown) => ConfigCache)(data)).toThrow(SdkError)
    })

    it('keeps the deprecated getRepresentation: a synthetic’s original on the chain, else the synthetic on it', () => {
        const deployment = Deployment.named('mainnet')
        const cache = new ConfigCache('mainnet')
        const usdc = deployment
            .chain(ChainId.ETH_MAINNET)
            .tokens()
            .find((token) => token.symbol === 'USDC')!
        const sUsdc = usdc.syntheticOn(ChainId.SYMBIOSIS_MAINNET)!
        expect(sUsdc.symbol).toBe('sUSDC')
        expect(cache.getRepresentation(usdc, ChainId.SYMBIOSIS_MAINNET)).toBe(sUsdc)
        expect(cache.getRepresentation(sUsdc, ChainId.ETH_MAINNET)).toBe(usdc)
        expect(cache.getRepresentation(usdc, ChainId.BSC_MAINNET)).toBeUndefined()
        expect(cache.getRepresentation(sUsdc, ChainId.BSC_MAINNET)).toBeUndefined()
    })

    it("gives each pool the deployment's chain of its chainId", () => {
        const deployment = Deployment.named('mainnet')
        for (const pool of deployment.omniPools()) expect(pool.chain).toBe(deployment.chain(pool.chainId))
    })

    it('gives each pool its tokens, their indexes and its transit tokens, as the deprecated lookups do', () => {
        const deployment = Deployment.named('mainnet')
        const symbiosis = new Symbiosis('mainnet', 'test')
        for (const pool of deployment.omniPools()) {
            expect(pool.tokens.map((token) => token.address)).toEqual(
                symbiosis.getOmniPoolTokens(pool).map((token) => token.address)
            )
            for (const token of pool.tokens) {
                expect(pool.indexOf(token)).toBe(symbiosis.getOmniPoolTokenIndex(pool, token))
                expect(deployment.omniPoolOf(token)).toBe(pool)
            }
            for (const { id } of deployment.chains()) {
                const transit = pool.transitTokens(id)
                // The pool lists them in its own order, and the deprecated list in the chain's.
                expect(transit.map((token) => token.address).sort()).toEqual(
                    symbiosis
                        .transitTokens(id, pool)
                        .map((token) => token.address)
                        .sort()
                )
                for (const token of transit) expect(deployment.omniPoolOf(token)).toBe(pool)
            }
        }
    })

    it('rejects deployment data that does not parse', () => {
        const token = synthetic(POOL_A, WETH)
        const parse = (data: unknown) => configCacheDataSchema.safeParse(data).success
        expect(parse({ tokens: [token], omniPools: [] })).toBe(true)
        expect(parse({ tokens: [{ ...token, address: 'nope' }], omniPools: [] })).toBe(false)
        expect(parse({ tokens: [{ ...token, address: POOL_A.replace('6148FD', '6148fD') }], omniPools: [] })).toBe(
            false
        )
        expect(parse({ tokens: [{ ...token, original: undefined }], omniPools: [] })).toBe(false)
        expect(parse({ tokens: [{ ...token, chainFromId: undefined }], omniPools: [] })).toBe(false)
        expect(parse({ tokens: [token], omniPools: [pool(POOL_B, [POOL_A, POOL_A])] })).toBe(false)
        expect(parse({ tokens: [token], omniPools: [pool(POOL_B, [POOL_A]), pool(POOL_B, [])] })).toBe(false)
        expect(parse({ tokens: [token] })).toBe(false)
        expect(() => parseConfigCacheData({ tokens: [token] })).toThrow(ZodError)
    })

    it('parses its cache data, and errors with a ZodError on data that does not parse', () => {
        const config = localDeployment(WETH).config
        const token = synthetic(POOL_A, WETH)
        const deployment = new Deployment(config, { tokens: [token], omniPools: [] })
        expect(deployment.cacheData).toEqual(parseConfigCacheData({ tokens: [token], omniPools: [] }))
        expect(() => new Deployment(config, { tokens: [{ ...token, address: lower(POOL_A) }], omniPools: [] })).toThrow(
            ZodError
        )
    })

    it('errors with its path for a synthetic or a pool token that the deployment does not have', () => {
        const issue = (data: Partial<ConfigCacheDataInput>) => zodIssues(() => localDeployment(WETH, { data }))[0].path
        // DAI is the chain's, but not the config's
        expect(issue({ tokens: [synthetic(POOL_A, WETH), synthetic(POOL_B, DAI)] })).toEqual(['tokens', 1, 'original'])
        // WETH is a real token, not a synthetic
        expect(issue({ tokens: [syntheticOfSynthetic(POOL_A, WETH)] })).toEqual(['tokens', 0, 'original'])
        expect(issue({ omniPools: [pool(POOL_A, [WETH, DAI])] })).toEqual(['omniPools', 0, 'tokens', 1, 'address'])
    })

    it('errors on data’s EVM address without a checksum, with its path', () => {
        const issues = zodIssues(() =>
            parseConfigCacheData({
                tokens: [synthetic(lower(POOL_A), lower(WETH))],
                omniPools: [pool(lower(POOL_B), [lower(POOL_A)])],
            })
        )
        expect(issues.map(({ path }) => path)).toEqual([
            ['tokens', 0, 'address'],
            ['tokens', 0, 'original', 'address'],
            ['omniPools', 0, 'address'],
            ['omniPools', 0, 'oracle'],
            ['omniPools', 0, 'tokens', 0, 'address'],
        ])
    })

    it('finds its tokens and pools by an address in any case', () => {
        const deployment = localDeployment(WETH, {
            data: { tokens: [synthetic(POOL_A, WETH)], omniPools: [pool(POOL_B, [POOL_A])] },
        })
        const chain = deployment.chain(LOCAL)
        const [weth] = deployment.tokens()
        expect(deployment.token(new Token(chain, { chainId: LOCAL, address: lower(WETH), decimals: 18 }))).toBe(weth)
        const [omniPool] = deployment.omniPools()
        const lowercase = { ...omniPool, address: lower(POOL_B) }
        expect(new ConfigCache(deployment).getOmniPoolByConfig(lowercase)).toBe(omniPool.info)
    })

    it('numbers the config’s real tokens, then the config cache’s synthetics', () => {
        const stables: TokenReferenceInput[] = [
            { address: WETH, symbol: 'WETH' },
            { address: DAI, symbol: 'DAI' },
        ]
        const data = {
            tokens: [synthetic(POOL_A, WETH), synthetic(POOL_B, DAI)],
            omniPools: [pool(POOL_A, [POOL_B, POOL_A])],
        }
        const deployment = localDeployment(WETH, { stables, data })
        expect(deployment.tokens().map(({ info }) => [info.id, info.originalId])).toEqual([
            [0, undefined],
            [1, undefined],
            [2, 0],
            [3, 1],
        ])
        const [info] = deployment.omniPools().map((omniPool) => omniPool.info)
        expect([info.id, info.tokens]).toEqual([
            0,
            [
                { index: 0, tokenId: 3 },
                { index: 1, tokenId: 2 },
            ],
        ])
        expect(new ConfigCache(deployment).getTokenInfoById(3).symbol).toBe(synthetic(POOL_B, DAI).symbol)
    })

    it('builds originals before their synthetics in any order of the data, and errors for originals that form a loop', () => {
        const build = (tokens: ConfigCacheDataInput['tokens']) => localDeployment(WETH, { data: { tokens } })
        const ids = (tokens: { info: { id: number } }[]) => tokens.map((token) => token.info.id)

        const deployment = build([syntheticOfSynthetic(DAI, POOL_B), synthetic(POOL_A, WETH), synthetic(POOL_B, WETH)])
        expect(ids(deployment.tokens())).toEqual([0, 1, 2, 3])
        expect(ids(deployment.chain(LOCAL).tokens())).toEqual([0, 1, 2, 3])
        const [weth, sDai, , sPoolB] = deployment.tokens()
        expect(ids(weth.synthetics).sort()).toEqual([2, 3])
        expect(ids(sPoolB.synthetics)).toEqual([1])
        expect(sDai instanceof SyntheticToken && sDai.original).toBe(sPoolB)
        // a synthetic takes its original's metadata, and keeps its own symbol
        expect([sDai.decimals, sDai.deprecated, sDai.symbol]).toEqual([18, false, synthetic(DAI, POOL_B).symbol])

        expect(() => build([syntheticOfSynthetic(DAI, POOL_B), syntheticOfSynthetic(POOL_B, DAI)])).toThrow(
            /form a loop/
        )
        expect(() => build([syntheticOfSynthetic(DAI, DAI)])).toThrow(/form a loop/)
    })

    it("builds a real token from its chain's metadata, deprecated as its chain config says", () => {
        const stables: TokenReferenceInput[] = [
            { address: WETH, symbol: 'WETH' },
            { address: DAI, symbol: 'DAI', deprecated: true },
        ]
        const deployment = localDeployment(WETH, { stables })
        const [weth, dai] = deployment.tokens()
        expect([weth.symbol, weth.decimals, weth.deprecated]).toEqual(['WETH', 18, false])
        expect([dai.symbol, dai.deprecated, dai.canTransit]).toEqual(['DAI', true, false])
        expect(dai.info).toEqual({ id: 1, chainId: LOCAL, address: DAI, decimals: 18, symbol: 'DAI', deprecated: true })
        expect(() => localDeployment(WETH, { stables: [{ address: POOL_A, symbol: 'POOL' }] })).toThrow(/has no token/)
        expect(() => localDeployment(WETH, { stables: [{ address: DAI, symbol: 'USDC' }] })).toThrow(
            /stables name .* USDC, but its data names it DAI/
        )
    })

    it('numbers each BTC config’s token after the stables, and the deprecated getBtcConfig finds the config by it', () => {
        for (const name of ['mainnet', 'beta'] as const) {
            const deployment = Deployment.named(name)
            const [btcConfig] = deployment.config.btcConfigs
            const token = deployment.tokens()[deployment.config.chains.flatMap((chain) => chain.stables).length]
            expect([token.chainId, token.address, token.symbol]).toEqual([
                btcConfig.btc.chainId,
                btcConfig.btc.address,
                'BTC',
            ])
            expect(btcConfig.btc.symbol).toBe('BTC')
            expect(new Symbiosis(name, 'test').getBtcConfig(token).symBtcHelper).toEqual(btcConfig.symBtcHelper)
        }
    })

    it('errors for a BTC config that names its token by another symbol than its chain’s data', () => {
        const btcConfigs = mainnet.btcConfigs.map((btcConfig) => ({
            ...btcConfig,
            btc: { ...btcConfig.btc, symbol: 'XBT' },
        }))
        expect(() => new Deployment({ ...mainnet, btcConfigs }, Deployment.named('mainnet').cacheData)).toThrow(
            /btcConfigs name .* XBT, but its data names it BTC/
        )
    })

    it('finds a Tron token by its base58 address', () => {
        const tron = Deployment.named('mainnet').chain(ChainId.TRON_MAINNET)
        const usdt = new Token(tron, {
            chainId: ChainId.TRON_MAINNET,
            address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
            decimals: 6,
        })
        expect(usdt.address).toBe('0xa614f803B6FD780986A42c78Ec9c7f77e6DeD13C')
        expect(Deployment.named('mainnet').token(usdt)?.symbol).toBe('USDT')
    })

    describe('with two pools on a local chain', () => {
        const build = (pools: ReturnType<typeof pool>[]) =>
            localDeployment(WETH, {
                stables: [
                    { address: WETH, symbol: 'WETH' },
                    { address: DAI, symbol: 'DAI' },
                ],
                data: { omniPools: pools },
            })

        it('errors for a config whose pools are not the data’s', () => {
            const deployment = build([pool(POOL_A, [WETH]), pool(POOL_B, [DAI])])
            const config = (addresses: EvmAddressText[]) => ({
                ...deployment.config,
                omniPools: addresses.map((address) => ({ ...deployment.omniPools()[0], address })),
            })
            const data = deployment.cacheData
            expect(() => new Deployment(config([POOL_A, POOL_B]), data)).not.toThrow()
            expect(() => new Deployment(config([POOL_B, POOL_A]), data)).toThrow(/are not the data's/)
            expect(() => new Deployment(config([POOL_A]), data)).toThrow(/are not the data's/)
        })

        it('errors for data that puts a token in two pools', () => {
            expect(() => build([pool(POOL_A, [WETH]), pool(POOL_B, [WETH, DAI])])).toThrow(/trades in omni pools/)
        })

        it('gives the one transit token of a chain, and errors when there are several', () => {
            const one = build([pool(POOL_A, [WETH]), pool(POOL_B, [DAI])])
            const [wethPool, daiPool] = one.omniPools()
            expect(wethPool.transitToken(LOCAL).symbol).toBe('WETH')
            expect(daiPool.transitToken(LOCAL).symbol).toBe('DAI')
            const [bothPool] = build([pool(POOL_A, [WETH, DAI])]).omniPools()
            expect(() => bothPool.transitToken(LOCAL)).toThrow(/2 transit tokens/)
        })
    })

    it('gives no transit token on the pool’s own chain for a pool its tokens do not trade in', () => {
        const deployment = Deployment.named('mainnet')
        const symbiosis = new Symbiosis('mainnet', 'test')
        const usdc = deployment.omniPools().find((pool) => pool.coinGeckoId === 'usd-coin')!
        expect(() => usdc.transitToken(usdc.chainId)).toThrow(/Cannot find transitToken/)
        // the deprecated rule gave the chain's first token, whatever its pool
        expect(symbiosis.transitToken(usdc.chainId, usdc).symbol).toBe('WSIS')
    })

    it('ships its configs with every EVM address checksummed', () => {
        // a config's ChainData comes from chainData.ts, not from the config
        const evmAddresses = (value: unknown): string[] => {
            if (typeof value === 'string') return /^0x[0-9a-fA-F]{40}$/.test(value) ? [value] : []
            if (typeof value !== 'object' || value === null) return []
            return Object.entries(value).flatMap(([key, field]) => (key === 'chain' ? [] : evmAddresses(field)))
        }
        const addresses = [mainnet, beta, testnet, dev].flatMap(evmAddresses)
        expect(addresses.filter((address) => address !== getAddress(address))).toEqual([])
    })

    it('serializes its tokens as plain tokens', () => {
        const [token] = Deployment.named('mainnet').tokens()
        const plain = new Token(Deployment.named('mainnet').chain(token.chainId), token)
        expect(JSON.stringify(token)).toBe(JSON.stringify(plain))
    })
})
