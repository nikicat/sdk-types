import { describe, expect, expectTypeOf, it } from 'vitest'

import { parseTonAddress } from '../addresses'
import { ChainId } from '../constants'
import { Chain } from '../entities'
import { CHAIN_DATA, chainData } from './chainData'
import { beta, dev, mainnet, testnet } from './config'
import { zodIssues } from '../testing/zodIssues.fixture'
import { chainConfigSchema, chainDataSchema, configSchema, type TokenAttributes } from './types'

// EIP-1191's first test vector for RSK Mainnet (chain id 30), and its EIP-55 form.
const RSK_ADDRESS = '0x5aaEB6053f3e94c9b9a09f33669435E7ef1bEAeD'
const RSK_ADDRESS_EIP55 = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed'

describe('CHAIN_DATA', () => {
    it('has every chain id once', () => {
        const ids = Object.values(ChainId).filter((value) => typeof value === 'number')
        expect(CHAIN_DATA).toHaveLength(ids.length)
        expect(new Set(CHAIN_DATA.map((data) => data.id)).size).toBe(ids.length)
        for (const id of ids) expect(chainData(id).id).toBe(id)
    })

    it('gives a Bitcoin network to the Bitcoin chains only', () => {
        const withNetwork = CHAIN_DATA.filter((data) => 'btcNetwork' in data).map((data) => data.id)
        expect(withNetwork.sort()).toEqual([ChainId.BTC_MAINNET, ChainId.BTC_MUTINY, ChainId.BTC_TESTNET4].sort())
        for (const data of CHAIN_DATA) expect('btcNetwork' in data).toBe(data.kind === 'btc')
    })

    it('gives Stellar, Cardano, Sui and Canton the kind other, not evm', () => {
        for (const id of [ChainId.XLM_MAINNET, ChainId.ADA_MAINNET, ChainId.SUI_MAINNET, ChainId.CANTON_MAINNET]) {
            expect(chainData(id).kind).toBe('other')
        }
    })

    it('gives each chain its wrapped gas token and its other tokens as its known tokens', () => {
        for (const data of CHAIN_DATA) {
            const chain = new Chain(data)
            const addresses = [data.wrappedGasToken, ...(data.tokens ?? [])].flatMap((token) => token?.address ?? [])
            expect(chain.knownTokens().map((token) => token.address)).toEqual(addresses)
            expect(chain.wrappedGasToken?.address).toBe(data.wrappedGasToken?.address)
        }
    })

    it('errors for a token listed twice, the wrapped gas token included', () => {
        const ethereum = chainData(ChainId.ETH_MAINNET)
        const issues = (data: object) => zodIssues(() => chainDataSchema.parse(data)).map(({ path }) => path)
        expect(issues({ ...ethereum, tokens: [...(ethereum.tokens ?? []), ethereum.wrappedGasToken!] })).toEqual([
            ['tokens'],
        ])
    })

    it("errors at a token's origin outside TOKEN_ORIGINS, with its path", () => {
        const ethereum = chainData(ChainId.ETH_MAINNET)
        const tokens = [{ ...ethereum.tokens![0], origin: 'circle-ccpt' }]
        const paths = zodIssues(() => chainDataSchema.parse({ ...ethereum, tokens })).map(({ path }) => path)
        expect(paths).toEqual([['tokens', 0, 'origin']])
    })

    it("parses a token's attributes into addresses, and errors at a bad one with its path and text", () => {
        const ton = chainData(ChainId.TON_MAINNET)
        const usdt = ton.tokens![0]
        expect(usdt.attributes?.ton).toBe(parseTonAddress('EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs'))
        expectTypeOf(usdt.attributes).toEqualTypeOf<TokenAttributes | undefined>()
        const bad = usdt.attributes!.ton!.slice(0, -1)
        const tokens = [{ ...usdt, attributes: { ton: bad } }]
        expect(zodIssues(() => chainDataSchema.parse({ ...ton, tokens }))).toEqual([
            { path: ['tokens', 0, 'attributes', 'ton'], message: `${bad} is not a valid address.` },
        ])
    })
})

describe('the data schemas', () => {
    const rootstock = chainData(ChainId.RSK_MAINNET)
    const ethereum = chainData(ChainId.ETH_MAINNET)
    const rootstockConfig = mainnet.chains.find((chainConfig) => chainConfig.id === ChainId.RSK_MAINNET)!

    it("parse an EIP-55 address, or one in the chain's own checksum, into EIP-55", () => {
        expect(chainDataSchema.parse({ ...ethereum, multicall: RSK_ADDRESS_EIP55 }).multicall).toBe(RSK_ADDRESS_EIP55)
        expect(chainDataSchema.parse({ ...rootstock, multicall: RSK_ADDRESS }).multicall).toBe(RSK_ADDRESS_EIP55)
        expect(chainConfigSchema.parse({ ...rootstockConfig, router: RSK_ADDRESS }).router).toBe(RSK_ADDRESS_EIP55)
        expect(
            chainConfigSchema.parse({
                ...rootstockConfig,
                onchainSwapRouter: { gateway: RSK_ADDRESS, executor: RSK_ADDRESS },
            }).onchainSwapRouter?.gateway
        ).toBe(RSK_ADDRESS_EIP55)
    })

    it('take an explorer as a base URL with no trailing slash, or empty', () => {
        expect(chainDataSchema.parse({ ...ethereum, explorer: '' }).explorer).toBe('')
        expect(chainDataSchema.parse({ ...ethereum, explorer: 'https://etherscan.io' }).explorer).toBe(
            'https://etherscan.io'
        )
        const issues = chainDataSchema.safeParse({ ...ethereum, explorer: 'https://etherscan.io/' }).error?.issues
        expect(issues?.map((issue) => issue.path)).toEqual([['explorer']])
    })

    it('take a Uniswap V2 init code hash as 32 bytes in hex', () => {
        if (!('factory' in ethereum.uniswapV2)) throw new Error('Ethereum has no Uniswap V2 factory')
        const factory = ethereum.uniswapV2.factory
        const initCodeHash = `0x${'ab'.repeat(32)}`
        expect(chainDataSchema.parse({ ...ethereum, uniswapV2: { factory, initCodeHash } }).uniswapV2).toEqual({
            factory,
            initCodeHash,
        })
        for (const bad of [initCodeHash.slice(0, -2), `0x${'zz'.repeat(32)}`, 'ab'.repeat(32)]) {
            const parsed = chainDataSchema.safeParse({ ...ethereum, uniswapV2: { factory, initCodeHash: bad } })
            expect(parsed.success).toBe(false)
        }
    })

    it('take each chain kind, and a Bitcoin network from its list only', () => {
        const ethereum = chainData(ChainId.ETH_MAINNET)
        const bitcoin = chainData(ChainId.BTC_MAINNET)
        for (const kind of ['tron', 'ton', 'solana', 'quai', 'perp', 'other']) {
            expect(chainDataSchema.parse({ ...ethereum, kind }).kind).toBe(kind)
        }
        expect(chainDataSchema.safeParse({ ...ethereum, kind: 'cosmos' }).success).toBe(false)
        for (const btcNetwork of ['bitcoin', 'testnet', 'regtest']) {
            expect(chainDataSchema.parse({ ...bitcoin, btcNetwork })).toMatchObject({ btcNetwork })
        }
        expect(chainDataSchema.safeParse({ ...bitcoin, btcNetwork: 'signet' }).success).toBe(false)
    })

    it('parse a swap limit as it is, and error at a bad one', () => {
        const limit = { chainId: ChainId.ETH_MAINNET, address: '', min: '1', max: '100' }
        expect(configSchema.parse({ ...mainnet, limits: [limit] }).limits).toEqual([limit])
        const issues = configSchema.safeParse({ ...mainnet, limits: [{ ...limit, max: 100 }] }).error?.issues
        expect(issues?.map((issue) => issue.path)).toEqual([['limits', 0, 'max']])
    })

    it('error at a bad address with its path, such as a Rootstock checksum on another chain or no checksum', () => {
        expect(zodIssues(() => chainDataSchema.parse({ ...ethereum, multicall: RSK_ADDRESS }))).toEqual([
            { path: ['multicall'], message: `${RSK_ADDRESS} is not a valid address.` },
        ])
        const lowercase = RSK_ADDRESS.toLowerCase()
        expect(zodIssues(() => chainDataSchema.parse({ ...rootstock, multicall: lowercase }))).toEqual([
            { path: ['multicall'], message: `${lowercase} has no checksum: write it as ${RSK_ADDRESS_EIP55}.` },
        ])
        const ethereumConfig = mainnet.chains.find((chainConfig) => chainConfig.id === ChainId.ETH_MAINNET)!
        const badConfig = {
            ...mainnet,
            chains: [rootstockConfig, { ...ethereumConfig, depository: undefined, router: RSK_ADDRESS }],
        }
        expect(zodIssues(() => configSchema.parse(badConfig))).toEqual([
            { path: ['chains', 1, 'router'], message: `${RSK_ADDRESS} is not a valid address.` },
        ])
    })
})

describe.each([
    ['mainnet', mainnet],
    ['beta', beta],
    ['testnet', testnet],
    ['dev', dev],
])('the %s config', (_, config) => {
    it('gives each chain its own chain data', () => {
        for (const chainConfig of config.chains) {
            expect(chainConfig.chain).toBe(chainData(chainConfig.id))
        }
    })
})
