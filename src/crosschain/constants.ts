import { type EvmAddressText, parseEvmAddress } from '../addresses'
import { ChainId } from '../constants'
import { CHAIN_DATA } from './chainData'
import type { EvmAddress } from './types'
import { GAS_TOKEN, Token, WETH } from '../entities'
import { ChainCatalogue } from '../entities/chainCatalogue'
import { chainEntries } from '../utils'

/**
 * Each chain's wrapped gas token, by chain id, for the chains that have a multicall contract.
 * @deprecated Use the chain's `wrappedGasToken` (Chain) instead.
 */
export const WETH_ONLY: { readonly [chainId in ChainId]?: Token[] } = Object.fromEntries(
    chainEntries(CHAIN_DATA, ({ id, multicall }) => (multicall === undefined ? undefined : [WETH[id]]))
)

/** @deprecated Read `chainData(id).multicall` instead. */
export const MULTICALL_ADDRESSES: { [chainId in ChainId]?: EvmAddress } = Object.fromEntries(
    chainEntries(CHAIN_DATA, (data) => data.multicall)
)

/** @deprecated Read `chainData(id).uniswapV2.factory` instead. */
export const FACTORY_ADDRESS = Object.fromEntries(
    chainEntries(CHAIN_DATA, ({ uniswapV2 }) => ('factory' in uniswapV2 ? uniswapV2.factory : undefined))
) as Record<ChainId, EvmAddress>

/** @deprecated Read `chainData(id).uniswapV2.initCodeHash` instead. */
export const INIT_CODE_HASH = Object.fromEntries(
    chainEntries(CHAIN_DATA, ({ uniswapV2 }) => ('initCodeHash' in uniswapV2 ? uniswapV2.initCodeHash : undefined))
) as Record<ChainId, string>

/** @deprecated Read `chainData(id).coinGecko?.platform` instead. */
export const COINGECKO_PLATFORMS = new Map<ChainId, string>(
    chainEntries(CHAIN_DATA, (data) => data.coinGecko?.platform)
)

/** @deprecated Read `chainData(id).coinGecko?.gasTokenId` instead. */
export const COINGECKO_GAS_TOKEN_IDS = new Map<ChainId, string>(
    chainEntries(CHAIN_DATA, (data) => data.coinGecko?.gasTokenId)
)

// All non-native chains supported by Changelly where SDK builds a transfer tx
const CHANGELLY_TRADE_CHAIN_IDS = new Set<ChainId>([
    // EVM
    ChainId.ETH_MAINNET,
    ChainId.BSC_MAINNET,
    ChainId.BASE_MAINNET,
    ChainId.ARBITRUM_MAINNET,
    ChainId.OPTIMISM_MAINNET,
    ChainId.MATIC_MAINNET,
    ChainId.AVAX_MAINNET,
    ChainId.LINEA_MAINNET,
    ChainId.ZKSYNC_MAINNET,
    ChainId.BERACHAIN_MAINNET,
    ChainId.SONIC_MAINNET,
    ChainId.MANTA_MAINNET,
    ChainId.TAIKO_MAINNET,
    ChainId.PLASMA_MAINNET,
    ChainId.MONAD_MAINNET,
    ChainId.ROBINHOOD_MAINNET,
    // Non EVM
    ChainId.TON_MAINNET,
    ChainId.TRON_MAINNET,
    ChainId.SOLANA_MAINNET,
])

// Changelly-exclusive native chains — no token registry exists, so metadata is defined here.
export const CHANGELLY_NATIVE_CHAINS = [
    { chainId: ChainId.XMR_MAINNET, ticker: 'xmr', symbol: 'XMR', name: 'Monero', decimals: 12 },
    { chainId: ChainId.ZCASH_MAINNET, ticker: 'zec', symbol: 'ZEC', name: 'Zcash', decimals: 8 },
] as const

const CHANGELLY_NATIVE_CHAIN_IDS = new Set<ChainId>(CHANGELLY_NATIVE_CHAINS.map(({ chainId }) => chainId))

// Native L1 chains reachable as THORChain swap destinations.
export const THORCHAIN_L1_DEST_CHAIN_IDS: ChainId[] = [
    ChainId.BTC_MAINNET,
    ChainId.LTC_MAINNET,
    ChainId.BCH_MAINNET,
    ChainId.XRP_MAINNET,
    ChainId.DOGE_MAINNET,
]

export function isChangellyNativeChainId(chainId: ChainId | undefined): boolean {
    return chainId !== undefined && CHANGELLY_NATIVE_CHAIN_IDS.has(chainId)
}

export function isThorChainL1DestChainId(chainId: ChainId | undefined): boolean {
    return chainId !== undefined && THORCHAIN_L1_DEST_CHAIN_IDS.includes(chainId)
}

export function isChangellyTradeChainId(chainId: ChainId): boolean {
    return CHANGELLY_TRADE_CHAIN_IDS.has(chainId)
}

export function isChangellySupportedChainId(chainId: ChainId | undefined): boolean {
    return chainId !== undefined && (CHANGELLY_NATIVE_CHAIN_IDS.has(chainId) || CHANGELLY_TRADE_CHAIN_IDS.has(chainId))
}

// Maps a Changelly `blockchain` string (from getCurrenciesFull) to our ChainId.
// Changelly's 'cronos' and 'sei' are the Cosmos chains (Cronos POS, Sei Cosmos), not
// our Cronos EVM and Sei EVM, so they are deliberately left out.
export const CHANGELLY_BLOCKCHAIN_TO_CHAIN_ID: Record<string, ChainId> = {
    // EVM
    ethereum: ChainId.ETH_MAINNET,
    binance_smart_chain: ChainId.BSC_MAINNET,
    BASE: ChainId.BASE_MAINNET,
    arbitrum: ChainId.ARBITRUM_MAINNET,
    optimism: ChainId.OPTIMISM_MAINNET,
    polygon: ChainId.MATIC_MAINNET,
    avaxc: ChainId.AVAX_MAINNET,
    LINEA: ChainId.LINEA_MAINNET,
    ZKSYNC: ChainId.ZKSYNC_MAINNET,
    bera: ChainId.BERACHAIN_MAINNET,
    sonic: ChainId.SONIC_MAINNET,
    manta: ChainId.MANTA_MAINNET,
    TAIKO: ChainId.TAIKO_MAINNET,
    plasma: ChainId.PLASMA_MAINNET,
    mon: ChainId.MONAD_MAINNET,
    robinhood: ChainId.ROBINHOOD_MAINNET,
    rootstock: ChainId.RSK_MAINNET,
    hyperevm: ChainId.HYPEREVM_MAINNET,
    stable: ChainId.STABLE_MAINNET,
    'Metis Andromeda': ChainId.METIS_MAINNET,
    MERL: ChainId.MERLIN_MAINNET,
    // Non-EVM trade chains
    tron: ChainId.TRON_MAINNET,
    solana: ChainId.SOLANA_MAINNET,
    ton: ChainId.TON_MAINNET,
    bitcoin: ChainId.BTC_MAINNET,
    // Changelly-native chains
    litecoin: ChainId.LTC_MAINNET,
    doge: ChainId.DOGE_MAINNET,
    monero: ChainId.XMR_MAINNET,
    ripple: ChainId.XRP_MAINNET,
    stellar: ChainId.XLM_MAINNET,
    cardano: ChainId.ADA_MAINNET,
    bitcoin_cash: ChainId.BCH_MAINNET,
    sui: ChainId.SUI_MAINNET,
    cc: ChainId.CANTON_MAINNET,
    zcash: ChainId.ZCASH_MAINNET,
}

export enum ChainFlipChainId {
    Ethereum = 1,
    Polkadot = 2,
    Bitcoin = 3,
    Arbitrum = 4,
    Solana = 5,
    Tron = 7,
}

export enum ChainFlipAssetId {
    ETH = 1,
    FLIP = 2,
    USDC = 3,
    DOT = 4,
    BTC = 5,
    arbETH = 6,
    arbUSDC = 7,
    USDT = 8,
    SOL = 9,
    solUSDC = 10,
    Trx = 17,
    TrxUsdt = 18,
}

export interface ChainFlipToken {
    chainId: ChainFlipChainId
    assetId: ChainFlipAssetId
    /** ChainFlip's name of the chain, such as `Ethereum`, as plain text rather than an @chainflip/sdk type. */
    chain: string
    /** ChainFlip's name of the asset, such as `USDC`, as plain text rather than an @chainflip/sdk type. */
    asset: string
    token: Token
}

export interface ChainFlipConfig {
    src: ChainFlipToken
    dst: ChainFlipToken
}

// Solana's USDC is not in the chain's data. The address is a placeholder; the token's Solana address is
// attributes.solana.
const CF_SOL_USDC_TOKEN = new Token(ChainCatalogue.shipped().chain(ChainId.SOLANA_MAINNET), {
    name: 'USDC',
    symbol: 'USDC',
    address: '0x0000000000000000000000000000000000000003',
    chainId: ChainId.SOLANA_MAINNET,
    decimals: 6,
    icons: {
        large: `https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png`,
        small: `https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png`,
    },
    attributes: {
        solana: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    },
})

/** Returns the chain's token at `address` from the chain's data. */
function chainToken(chainId: ChainId, address: EvmAddressText): Token {
    return ChainCatalogue.shipped().chain(chainId).token(parseEvmAddress(address))
}

/** Returns the chain's USDC from its data, named "USDC" as 0.0.x named it. The data names it "USD Coin". */
function chainUsdc(chainId: ChainId, address: EvmAddressText): Token {
    const usdc = chainToken(chainId, address)
    return new Token(usdc.chain, { ...usdc, name: 'USDC' })
}

const CF_ARB_USDC_TOKEN = chainUsdc(ChainId.ARBITRUM_MAINNET, '0xaf88d065e77c8cC2239327C5EDb3A432268e5831')

const CF_ETH_USDC_TOKEN = chainUsdc(ChainId.ETH_MAINNET, '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48')

export const TRON_USDT = chainToken(ChainId.TRON_MAINNET, '0xa614f803B6FD780986A42c78Ec9c7f77e6DeD13C')

export const CF_BTC_BTC: ChainFlipToken = {
    chainId: ChainFlipChainId.Bitcoin,
    assetId: ChainFlipAssetId.BTC,
    chain: 'Bitcoin',
    asset: 'BTC',
    token: GAS_TOKEN[ChainId.BTC_MAINNET],
}

export const CF_ETH_ETH: ChainFlipToken = {
    chainId: ChainFlipChainId.Ethereum,
    assetId: ChainFlipAssetId.ETH,
    chain: 'Ethereum',
    asset: 'ETH',
    token: GAS_TOKEN[ChainId.ETH_MAINNET],
}

export const CF_ETH_USDC: ChainFlipToken = {
    chainId: ChainFlipChainId.Ethereum,
    assetId: ChainFlipAssetId.USDC,
    chain: 'Ethereum',
    asset: 'USDC',
    token: CF_ETH_USDC_TOKEN,
}

export const CF_ARB_ETH: ChainFlipToken = {
    chainId: ChainFlipChainId.Arbitrum,
    assetId: ChainFlipAssetId.arbETH,
    chain: 'Arbitrum',
    asset: 'ETH',
    token: GAS_TOKEN[ChainId.ARBITRUM_MAINNET],
}

export const CF_ARB_USDC: ChainFlipToken = {
    chainId: ChainFlipChainId.Arbitrum,
    assetId: ChainFlipAssetId.arbUSDC,
    chain: 'Arbitrum',
    asset: 'USDC',
    token: CF_ARB_USDC_TOKEN,
}

export const CF_SOL_SOL: ChainFlipToken = {
    chainId: ChainFlipChainId.Solana,
    assetId: ChainFlipAssetId.SOL,
    chain: 'Solana',
    asset: 'SOL',
    token: GAS_TOKEN[ChainId.SOLANA_MAINNET],
}

export const CF_SOL_USDC: ChainFlipToken = {
    chainId: ChainFlipChainId.Solana,
    assetId: ChainFlipAssetId.solUSDC,
    chain: 'Solana',
    asset: 'USDC',
    token: CF_SOL_USDC_TOKEN,
}

export const CF_TRON_USDT: ChainFlipToken = {
    chainId: ChainFlipChainId.Tron,
    assetId: ChainFlipAssetId.TrxUsdt,
    chain: 'Tron',
    asset: 'USDT',
    token: TRON_USDT,
}

export const CF_TRON_TRX: ChainFlipToken = {
    chainId: ChainFlipChainId.Tron,
    assetId: ChainFlipAssetId.Trx,
    chain: 'Tron',
    asset: 'TRX',
    token: GAS_TOKEN[ChainId.TRON_MAINNET],
}

export const CHAIN_FLIP_TOKENS: ChainFlipToken[] = [
    CF_BTC_BTC,
    CF_ETH_ETH,
    CF_ETH_USDC,
    CF_ARB_ETH,
    CF_ARB_USDC,
    CF_SOL_SOL,
    CF_SOL_USDC,
    CF_TRON_USDT,
    CF_TRON_TRX,
]

const CHAIN_FLIP_TO_BTC_CONFIGS: ChainFlipConfig[] = [
    { src: CF_ARB_USDC, dst: CF_BTC_BTC },
    { src: CF_ETH_USDC, dst: CF_BTC_BTC },
]
export const CHAIN_FLIP_TO_BTC_TOKENS_IN = CHAIN_FLIP_TO_BTC_CONFIGS.map((i) => i.src.token)

const CHAIN_FLIP_TO_SOLANA_CONFIGS: ChainFlipConfig[] = [
    { src: CF_ARB_USDC, dst: CF_SOL_SOL },
    { src: CF_ARB_USDC, dst: CF_SOL_USDC },
    { src: CF_ETH_USDC, dst: CF_SOL_SOL },
    { src: CF_ETH_USDC, dst: CF_SOL_USDC },
]
export const CHAIN_FLIP_TO_SOLANA_TOKENS_IN = CHAIN_FLIP_TO_SOLANA_CONFIGS.map((i) => i.src.token)

const CHAIN_FLIP_FROM_SOLANA_CONFIGS: ChainFlipConfig[] = [
    { src: CF_SOL_SOL, dst: CF_BTC_BTC },
    { src: CF_SOL_SOL, dst: CF_ETH_ETH },
    { src: CF_SOL_SOL, dst: CF_ETH_USDC },
    { src: CF_SOL_SOL, dst: CF_ARB_ETH },
    { src: CF_SOL_SOL, dst: CF_ARB_USDC },
    { src: CF_SOL_USDC, dst: CF_BTC_BTC },
    { src: CF_SOL_USDC, dst: CF_ETH_ETH },
    { src: CF_SOL_USDC, dst: CF_ETH_USDC },
    { src: CF_SOL_USDC, dst: CF_ARB_ETH },
    { src: CF_SOL_USDC, dst: CF_ARB_USDC },
    { src: CF_SOL_SOL, dst: CF_TRON_USDT },
    { src: CF_SOL_USDC, dst: CF_TRON_USDT },
    { src: CF_SOL_SOL, dst: CF_TRON_TRX },
    { src: CF_SOL_USDC, dst: CF_TRON_TRX },
]
export const CHAIN_FLIP_FROM_SOLANA_TOKENS_OUT = CHAIN_FLIP_FROM_SOLANA_CONFIGS.map((c) => c.dst.token)
