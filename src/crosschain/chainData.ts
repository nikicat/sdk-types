import { z } from 'zod'

import { ChainId } from '../constants'
import { type ChainData, type ChainDataInput, chainDataSchema } from './types'

// Addresses are written checksummed (EIP-55, or the chain's own checksum). CHAIN_DATA parses them once, at import,
// into EIP-55 `EvmAddress` values.
const CHAIN_DATA_INPUT: readonly ChainDataInput[] = [
    {
        id: ChainId.TON_MAINNET,
        name: 'TON',
        explorer: 'https://tonviewer.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
        },
        kind: 'ton',
        gasToken: {
            name: 'Gram',
            symbol: 'GRAM',
            address: '',
            decimals: 9,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
            },
        },
        tokens: [
            {
                name: 'USDt',
                symbol: 'USDT',
                address: '0x9328Eb759596C38a25f59028B146Fecdc3621Dfe',
                decimals: 6,
                origin: 'native',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
                attributes: {
                    ton: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
                },
            },
            {
                name: 'EVAA',
                symbol: 'EVAA',
                address: '0xB1c95672B453fBFCA2A7cc6BFA274D6419cEf681',
                decimals: 9,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38376.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38376.png',
                },
                attributes: {
                    ton: 'EQBKMfjX_a_dsOLm-juxyVZytFP7_KKnzGv6J01kGc72gVBp',
                },
            },
            {
                name: 'DROPEE',
                symbol: 'DROPEE',
                address: '0x05414Da1c3f8bc86eB7919353Dd473aDCD96CF11',
                decimals: 9,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33907.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33907.png',
                },
                attributes: {
                    ton: 'EQDPGjm4PU81Dez2rmQFQU2hw_i8hut5GTU91HOtzZbPEWf8',
                },
            },
        ],
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'the-open-network', gasTokenId: 'the-open-network' },
    },
    {
        id: ChainId.TON_TESTNET,
        name: 'TON',
        explorer: 'https://testnet.tonviewer.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
        },
        kind: 'ton',
        gasToken: {
            name: 'Gram',
            symbol: 'GRAM',
            address: '',
            decimals: 9,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.BTC_MAINNET,
        name: 'Bitcoin',
        explorer: 'https://mempool.space',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
        },
        kind: 'btc',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        tokens: [
            {
                name: 'Bitcoin',
                symbol: 'BTC',
                address: '0xCa6d9dBE7B03CebdFBA6ae596b5280FF77C7F291',
                decimals: 8,
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                },
            },
        ],
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'bitcoin', gasTokenId: 'bitcoin' },
        btcNetwork: 'bitcoin',
    },
    {
        id: ChainId.BTC_MUTINY,
        name: 'Bitcoin Mutiny',
        explorer: 'https://mutinynet.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
        },
        kind: 'btc',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        btcNetwork: 'testnet',
    },
    {
        id: ChainId.BTC_TESTNET4,
        name: 'Bitcoin Testnet4',
        explorer: 'https://mempool.space/testnet4',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
        },
        kind: 'btc',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        btcNetwork: 'testnet',
    },
    {
        id: ChainId.ETH_MAINNET,
        name: 'Ethereum',
        explorer: 'https://etherscan.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
                decimals: 6,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0xd38BB40815d2B0c2d2c866e0c72c5728ffC76dd9',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
            {
                name: 'Tether USD',
                symbol: 'USDT',
                address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
                decimals: 6,
                origin: 'native',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
            {
                name: 'Wrapped BTC',
                symbol: 'WBTC',
                address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
                decimals: 8,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                },
            },
            {
                name: 'pufETH',
                symbol: 'pufETH',
                address: '0xD9A442856C234a39a81a089C06451EBAa4306a72',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/29325.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/29325.png',
                },
            },
            {
                name: 'Gravity',
                symbol: 'G',
                address: '0x9C7BEBa8F6eF6643aBd725e45a4E8387eF260649',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                },
            },
            {
                name: 'ApeCoin',
                symbol: 'APE',
                address: '0x4d224452801ACEd8B2F0aebE155379bb5D594381',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                },
            },
            {
                name: 'Symbiosis BTC',
                symbol: 'symBTC',
                address: '0x81C3060Ba8E87c06a493A5549e202Ee3741a794C',
                decimals: 8,
                origin: 'symbiosis',
                icons: {
                    large: 'https://app.symbiosis.finance/images/tokens/symBTC.svg',
                    small: 'https://app.symbiosis.finance/images/tokens/symBTC.svg',
                },
            },
        ],
        multicall: '0x5BA1e12693Dc8F9c48aAD8770482f4739bEeD696',
        uniswapV2: {
            factory: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
            initCodeHash: '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f',
        },
        coinGecko: { platform: 'ethereum', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.ETH_RINKEBY,
        name: 'Rinkeby',
        explorer: 'https://rinkeby.etherscan.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xc778417E063141139Fce010982780140Aa0cD5Ab',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
            },
        },
        multicall: '0x5BA1e12693Dc8F9c48aAD8770482f4739bEeD696',
        uniswapV2: {
            factory: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
            initCodeHash: '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f',
        },
    },
    {
        id: ChainId.ETH_KOVAN,
        name: 'Kovan',
        explorer: 'https://kovan.etherscan.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xd0A1E359811322d97991E03f863a0C30C2cF029C',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
            },
        },
        multicall: '0x5BA1e12693Dc8F9c48aAD8770482f4739bEeD696',
        uniswapV2: {
            factory: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
            initCodeHash: '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f',
        },
    },
    {
        id: ChainId.BSC_MAINNET,
        name: 'BNB',
        explorer: 'https://bscscan.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/smartchain/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/smartchain/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'BNB',
            symbol: 'BNB',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BNB',
            symbol: 'WBNB',
            address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
                decimals: 18,
                origin: 'binance-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'BUSD Token',
                symbol: 'BUSD',
                address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
                decimals: 18,
                origin: 'binance-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4687.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4687.png',
                },
            },
            {
                name: 'Ethereum Token',
                symbol: 'ETH',
                address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
                decimals: 18,
                origin: 'binance-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
            {
                name: 'Binance-Peg BTCB Token',
                symbol: 'BTCB',
                address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
                decimals: 18,
                origin: 'binance-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4023.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4023.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0xF98b660AdF2ed7d9d9D9dAACC2fb0CAce4F21835',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
            {
                name: 'Gravity',
                symbol: 'G',
                address: '0x9C7BEBa8F6eF6643aBd725e45a4E8387eF260649',
                decimals: 18,
                origin: 'create2-mint-burn',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                },
            },
            {
                name: 'EVAA',
                symbol: 'EVAA',
                address: '0xaa036928c9c0Df07d525B55ea8EE690Bb5a628C1',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38376.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38376.png',
                },
            },
        ],
        multicall: '0xfF6FD90A470Aaa0c1B8A54681746b07AcdFedc9B',
        uniswapV2: {
            factory: '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73',
            initCodeHash: '0x00fb7f630766e6a796048ea87d01acd3068e8ff67d078148a3fa3f4a84f69bd5',
        },
        coinGecko: { platform: 'binance-smart-chain', gasTokenId: 'binancecoin' },
    },
    {
        id: ChainId.BSC_TESTNET,
        name: 'BNB',
        explorer: 'https://testnet.bscscan.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/smartchain/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/smartchain/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'BNB',
            symbol: 'BNB',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BNB',
            symbol: 'WBNB',
            address: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
            },
        },
        tokens: [
            {
                name: 'WTON(BSC)',
                symbol: 'WTON(BSC)',
                address: '0xe015581A4e36eEbf170a3F4a686fa7606d511b13',
                decimals: 9,
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11419.png',
                },
            },
        ],
        multicall: '0xbC4F726A6dB460DcFE49E6a56886470B94Dfc302',
        uniswapV2: {
            factory: '0x6725F303b657a9451d8BA641348b6761A6CC7a17',
            initCodeHash: '0xd0d4c4cd0848c93cb4fd1f498d7013ee6bfb25783ea21593d5834f5d250ece66',
        },
    },
    {
        id: ChainId.MATIC_MAINNET,
        name: 'Polygon',
        explorer: 'https://polygonscan.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'POL',
            symbol: 'POL',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/28321.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/28321.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped MATIC',
            symbol: 'WMATIC',
            address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin (PoS) (USDC.e)',
                symbol: 'USDC.e',
                address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                decimals: 6,
                origin: 'polygon-pos-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Wrapped Ether',
                symbol: 'WETH',
                address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
                decimals: 18,
                origin: 'polygon-pos-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0x275617327c958bD06b5D6b871E7f491D76113dd8',
        uniswapV2: {
            factory: '0x5757371414417b8C6CAad45bAeF941aBc7d3Ab32',
            initCodeHash: '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f',
        },
        coinGecko: { platform: 'polygon-pos', gasTokenId: 'matic-network' },
    },
    {
        id: ChainId.MATIC_MUMBAI,
        name: 'Mumbai',
        explorer: 'https://mumbai.polygonscan.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MATIC',
            symbol: 'MATIC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3890.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3890.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped MATIC',
            symbol: 'WMATIC',
            address: '0x9c3C9283D3e44854697Cd22D3Faa240Cfb032889',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png',
            },
        },
        multicall: '0xe9939e7Ea7D7fb619Ac57f648Da7B1D425832631',
        uniswapV2: {
            factory: '0x8a628F00710993c1cebbaa02338d2264ee7056C6',
            initCodeHash: '0x85f8ad645fe62917d6939782650649d3d7c4b5f25d81415a9fac4a9f341793ca',
        },
    },
    {
        id: ChainId.AVAX_MAINNET,
        name: 'Avalanche',
        explorer: 'https://snowtrace.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/avalanchex/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/avalanchex/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'AVAX',
            symbol: 'AVAX',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5805.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5805.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped AVAX',
            symbol: 'WAVAX',
            address: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9462.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9462.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E',
                decimals: 6,
                origin: 'circle-cctp',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0xA7D7079b0FEaD91F3e65f86E8915Cb59c1a4C664',
                decimals: 6,
                origin: 'avalanche-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0x29b6603D17B9D8f021EcB8845B6FD06E1Adf89DE',
        uniswapV2: {
            factory: '0xefa94DE7a4656D787667C749f7E1223D71E9FD88',
            initCodeHash: '0x40231f6b438bce0797c9ada29b718a87ea0a5cea3fe9a771abdd76bd41a3e545',
        },
        coinGecko: { platform: 'avalanche', gasTokenId: 'avalanche-2' },
    },
    {
        id: ChainId.AVAX_TESTNET,
        name: 'Fuji',
        explorer: 'https://testnet.snowtrace.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/avalanchex/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/avalanchex/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'AVAX',
            symbol: 'AVAX',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5805.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5805.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped AVAX',
            symbol: 'WAVAX',
            address: '0xd00ae08403B9bbb9124bB305C09058E32C39A48c',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9462.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9462.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped BTC',
                symbol: 'WBTC',
                address: '0x9374Ea7A11c5B185A6631effF22c015E71c67581',
                decimals: 8,
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                },
            },
        ],
        multicall: '0x9A9b5Ef5CeAbaC69d3B4A71c4da782554A35B638',
        uniswapV2: {
            factory: '0xb278D63e2E2a4aeb5A398eB87a91FF909B72C8D5',
            initCodeHash: '0x85f8ad645fe62917d6939782650649d3d7c4b5f25d81415a9fac4a9f341793ca',
        },
    },
    {
        id: ChainId.HECO_MAINNET,
        name: 'HECO',
        explorer: 'https://hecoinfo.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/heco/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/heco/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'HT',
            symbol: 'HT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2502.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2502.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped HT',
            symbol: 'WHT',
            address: '0x5545153CCFcA01fbd7Dd11C0b23ba694D9509A6F',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8524.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8524.png',
            },
        },
        multicall: '0x0000000000000000000000000000000000000000',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.HECO_TESTNET,
        name: 'HECO',
        explorer: 'https://testnet.hecoinfo.com',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/heco/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/heco/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'HT',
            symbol: 'HT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2502.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2502.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped HT',
            symbol: 'WHT',
            address: '0x7aF326B6351C8A9b8fb8CD205CBe11d4Ac5FA836',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8524.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8524.png',
            },
        },
        multicall: '0x9A9b5Ef5CeAbaC69d3B4A71c4da782554A35B638',
        uniswapV2: {
            factory: '0xca33f6D096BDD7FcB28d708f631cD76E73Ecfc2d',
            initCodeHash: '0x85f8ad645fe62917d6939782650649d3d7c4b5f25d81415a9fac4a9f341793ca',
        },
    },
    {
        id: ChainId.OKEX_MAINNET,
        name: 'OEC',
        explorer: 'https://www.oklink.com/oec',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/exchanges/128x128/294.png',
            large: 'https://s2.coinmarketcap.com/static/img/exchanges/128x128/294.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'OKT',
            symbol: 'OKT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8267.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8267.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped OKT',
            symbol: 'WOKT',
            address: '0x8F8526dbfd6E38E3D8307702cA8469Bae6C56C15',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11132.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11132.png',
            },
        },
        multicall: '0x0000000000000000000000000000000000000000',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.OKEX_TESTNET,
        name: 'OEC',
        explorer: 'https://www.oklink.com/oec-test',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/exchanges/128x128/294.png',
            large: 'https://s2.coinmarketcap.com/static/img/exchanges/128x128/294.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'OKT',
            symbol: 'OKT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8267.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8267.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped OKT',
            symbol: 'WOKT',
            address: '0x2219845942d28716c0F7C605765fABDcA1a7d9E0',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11132.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11132.png',
            },
        },
        multicall: '0x9A9b5Ef5CeAbaC69d3B4A71c4da782554A35B638',
        uniswapV2: {
            factory: '0xD68B1DCDe3bAeB3FF1483Ad33c3efC6B6e0A8E4C',
            initCodeHash: '0x7f08f1b43a5b37be17b2d24d4f2c6b1311e19eedc53cc4528f0e72cdfb5d8d37',
        },
    },
    {
        id: ChainId.BOBA_MAINNET,
        name: 'Boba Ethereum',
        explorer: 'https://eth.bobascan.com',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-ethereum/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-ethereum/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x66a2A913e447d6b4BF33EFbec43aAeF87890FBbc',
                decimals: 6,
                origin: 'boba-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xaeD5b25BE1c3163c907a471082640450F928DDFE',
        uniswapV2: {
            factory: '0xc35DADB65012eC5796536bD9864eD8773aBc74C4',
            initCodeHash: '0xe18a34eb0e04b04f7a0ac29a6e80748dca96319b42c54d679cb821dca90c6303',
        },
        coinGecko: { platform: 'boba', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.BOBA_RINKEBY,
        name: 'Boba Rinkeby',
        explorer: 'https://blockexplorer.rinkeby.boba.network',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-ethereum/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-ethereum/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
                small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2/logo.png',
            },
        },
        multicall: '0x773ccF8BA321C9f96A100B4B0fa1eCF7046645f5',
        uniswapV2: {
            factory: '0xAB740666e226CB5B6b451EB943B0257A7CB3Ce0A',
            initCodeHash: '0x1db9efb13a1398e31bb71895c392fa1217130f78dc65080174491adcec5da9b9',
        },
    },
    {
        id: ChainId.BOBA_AVALANCHE,
        name: 'Boba Avalanche',
        explorer: 'https://blockexplorer.avax.boba.network',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-avalanche/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/boba-avalanche/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'BOBA',
            symbol: 'BOBA',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14556.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14556.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BOBA',
            symbol: 'WBOBA',
            address: '0x26c319B7B2cF823365414d082698C8ac90cbBA63',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14556.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14556.png',
            },
        },
        multicall: '0x92C5b5B66988E6B8931a8CD3faa418b42003DF2F',
        uniswapV2: {
            factory: '0xc35DADB65012eC5796536bD9864eD8773aBc74C4',
            initCodeHash: '0xe18a34eb0e04b04f7a0ac29a6e80748dca96319b42c54d679cb821dca90c6303',
        },
    },
    {
        id: ChainId.SYMBIOSIS_TESTNET,
        name: 'Symbiosis Testnet',
        explorer: 'https://symbiosis-nitro-testnet.explorer.caldera.xyz',
        icons: {
            small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
            large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
        },
        kind: 'evm',
        gasToken: {
            name: 'TVT',
            symbol: 'TVT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/15084.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/15084.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TVT',
            symbol: 'WTVT',
            address: '0x0000000000000000000000000000000000000000',
            decimals: 18,
            icons: {
                large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
            },
        },
        multicall: '0x7F373f8033D64Abd491ceBeAc2dE070050F97229',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.SYMBIOSIS_MAINNET,
        name: 'Symbiosis',
        explorer: 'https://symbiosis.calderaexplorer.xyz',
        icons: {
            small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
            large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
        },
        kind: 'evm',
        gasToken: {
            name: 'SIS',
            symbol: 'SIS',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped SIS',
            symbol: 'WSIS',
            address: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
            },
        },
        multicall: '0x6148FD6C649866596C3d8a971fC313E5eCE84882',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.MILKOMEDA_MAINNET,
        name: 'Milkomeda',
        explorer: 'https://explorer-mainnet-cardano-evm.c1.milkomeda.com',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/milkomeda/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/milkomeda/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MilkADA',
            symbol: 'MilkADA',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ADA',
            symbol: 'WADA',
            address: '0xAE83571000aF4499798d1e3b0fA0070EB3A3E3F9',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/19369.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/19369.png',
            },
        },
        multicall: '0xa46157Cda2D019Ba4cDcd8cE12A04760c15C355b',
        uniswapV2: {
            factory: '0x2ef06A90b0E7Ae3ae508e83Ea6628a3987945460',
            initCodeHash: '0x0103d86123641edae209ed992b2bf060ae2baab6a28f5b1eb7dad61335915104',
        },
    },
    {
        id: ChainId.MILKOMEDA_DEVNET,
        name: 'Milkomeda',
        explorer: 'https://explorer-devnet-cardano-evm.c1.milkomeda.com',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/milkomeda/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/milkomeda/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MilktADA',
            symbol: 'MilktADA',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TADA',
            symbol: 'WTADA',
            address: '0x01BbBB9C97FC43e3393E860fc8BbeaD47B6960dB',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/19369.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/19369.png',
            },
        },
        multicall: '0x41b5984f45AfB2560a0ED72bB69A98E8b32B3cCA',
        uniswapV2: {
            factory: '0x428779a1A596c9cFdB68f5DaEf78b14901B95566',
            initCodeHash: '0x0103d86123641edae209ed992b2bf060ae2baab6a28f5b1eb7dad61335915104',
        },
    },
    {
        id: ChainId.AURORA_MAINNET,
        name: 'Aurora',
        explorer: 'https://aurorascan.dev',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14803.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14803.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xC9BdeEd33CD01541e1eeD10f90519d2C06Fe3feB',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2396.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2396.png',
            },
        },
        multicall: '0xBF69a56D35B8d6f5A8e0e96B245a72F735751e54',
        uniswapV2: {
            factory: '0xc66F594268041dB60507F00703b152492fb176E7',
            initCodeHash: '0x754e1d90e536e4c1df81b7f030f47b4ca80c87120e145c294f098c83a6cb5ace',
        },
    },
    {
        id: ChainId.AURORA_TESTNET,
        name: 'Aurora',
        explorer: 'https://testnet.aurorascan.dev',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14803.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14803.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x1b6A3d5B5DCdF7a37CFE35CeBC0C4bD28eA7e946',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2396.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2396.png',
            },
        },
        multicall: '0x4a5143B13C84DB00E6d8c19b9EA00f3b91416d20',
        uniswapV2: {
            factory: '0x60913758635b54e6C9685f92201A5704eEe74748',
            initCodeHash: '0x4a697f690d1f46e0f1a897a8662acae31ced3039b00c052392ed0bc179f9f28c',
        },
    },
    {
        id: ChainId.TELOS_MAINNET,
        name: 'Telos',
        explorer: 'https://teloscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'TLOS',
            symbol: 'TLOS',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TLOS',
            symbol: 'WTLOS',
            address: '0xD102cE6A4dB07D247fcc28F366A623Df0938CA9E',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/telosnetwork/token-list/main/logos/wtlos.png',
                small: 'https://raw.githubusercontent.com/telosnetwork/token-list/main/logos/wtlos.png',
            },
        },
        tokens: [
            {
                name: 'syUSDC',
                symbol: 'USDC',
                address: '0xe6E5f3d264117E030C21920356641DbD5B3d660c',
                decimals: 6,
                origin: 'symbiosis',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0x53dC7535028e2fcaCa0d847AD108b9240C0801b1',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'telos', gasTokenId: 'telos' },
    },
    {
        id: ChainId.TELOS_TESTNET,
        name: 'Telos',
        explorer: 'https://testnet.teloscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'TLOS',
            symbol: 'TLOS',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/4660.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TLOS',
            symbol: 'WTLOS',
            address: '0xaE85Bf723A9e74d6c663dd226996AC1b8d075AA9',
            decimals: 18,
            icons: {
                large: 'https://raw.githubusercontent.com/telosnetwork/token-list/main/logos/wtlos.png',
                small: 'https://raw.githubusercontent.com/telosnetwork/token-list/main/logos/wtlos.png',
            },
        },
        multicall: '0x9a01bf917477dD9F5D715D188618fc8B7350cd22',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.SHARDEUM_TESTNET_2,
        name: 'Shardeum Liberty 2.X',
        explorer: 'https://explorer-liberty20.shardeum.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'SHM',
            symbol: 'SHM',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped SHM',
            symbol: 'WSHM',
            address: '0xb6204c4b6b2545cF23F5EC0Bf8AEB8cB56E13C15',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22353.png',
            },
        },
        multicall: '0x41b5984f45AfB2560a0ED72bB69A98E8b32B3cCA',
        uniswapV2: {
            factory: '0x1DAcbaB28Decd115c8AA6F183877C71b942aE406',
            initCodeHash: '0x3bde95ed3dcb15c415ca128950d4807b9e3698b981ff73007c9d3c220a5b2f6f',
        },
    },
    {
        id: ChainId.SCROLL_SEPOLIA,
        name: 'Scroll Sepolia',
        explorer: 'https://scroll-sepolia.l2scan.co',
        icons: {
            small: 'https://res.cloudinary.com/dzkjyvmsn/image/upload/v1680688496/scroll_p8h6bl.png',
            large: 'https://res.cloudinary.com/dzkjyvmsn/image/upload/v1680688496/scroll_p8h6bl.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x5300000000000000000000000000000000000004',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xF3Cfa393be621097669BcD2bD4923CEC347E1210',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.ZKSYNC_MAINNET,
        name: 'ZkSync Era',
        explorer: 'https://era.zksync.network',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24091.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24091.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x5AEa5775959fBC2557Cc8789bC1bf90A239D9a91',
            decimals: 18,
            origin: 'zksync-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4',
                decimals: 6,
                origin: 'zksync-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x1d17CBcF0D6D143135aE902365D2E5e2A16538D4',
                decimals: 6,
                origin: 'zksync-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Wrapped BTC',
                symbol: 'WBTC',
                address: '0xBBeB516fb02a01611cBBE0453Fe3c580D7281011',
                decimals: 8,
                origin: 'zksync-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0xdd9f72afED3631a6C85b5369D84875e6c42f1827',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
        ],
        multicall: '0x52192C3De01535a9Ad2743A5Fe4f774868103C20',
        uniswapV2: {
            factory: '0x40be1cBa6C5B47cDF9da7f963B6F761F4C60627D',
            initCodeHash: '0x95d5c05820d58f1c8cc736b47fe10a29ddcd2cf73a0d842e8537b9fe510fc618',
        },
        coinGecko: { platform: 'zksync', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.ARBITRUM_MAINNET,
        name: 'Arbitrum One',
        explorer: 'https://arbiscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11841.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11841.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
            decimals: 18,
            origin: 'arbitrum-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
                decimals: 6,
                origin: 'circle-cctp',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'USD Coin (Arb1)',
                symbol: 'USDC.e',
                address: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8',
                decimals: 6,
                origin: 'arbitrum-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0x9E758B8a98a42d612b3D38B66a22074DC03D7370',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
            {
                name: 'ApeCoin',
                symbol: 'APE',
                address: '0x7f9FBf9bDd3F4105C478b996B648FE6e828a1e98',
                decimals: 18,
                origin: 'layerzero-oft',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                },
            },
        ],
        multicall: '0x80C7DD17B01855a6D2347444a0FCC36136a314de',
        uniswapV2: {
            factory: '0xd394E9CC20f43d2651293756F8D320668E850F1b',
            initCodeHash: '0x8336ef61546f16041265cbd61fb71f00434b515a1f3dba059227802ec4a4be4f',
        },
        coinGecko: { platform: 'arbitrum-one', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.OPTIMISM_MAINNET,
        name: 'Optimism',
        explorer: 'https://optimistic.etherscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11840.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/11840.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'optimism-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0x7F5c764cBc14f9669B88837ca1490cCa17c31607',
                decimals: 6,
                origin: 'optimism-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'optimistic-ethereum', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.TRON_MAINNET,
        name: 'Tron',
        explorer: 'https://tronscan.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
        },
        kind: 'tron',
        gasToken: {
            name: 'TRX',
            symbol: 'TRX',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TRX',
            symbol: 'WTRX',
            address: '0x891cdb91d149f23B1a45D9c5Ca78a88d0cB44C18',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            },
        },
        tokens: [
            {
                name: 'Tether USDt',
                symbol: 'USDT',
                address: '0xa614f803B6FD780986A42c78Ec9c7f77e6DeD13C',
                decimals: 6,
                origin: 'native',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
        ],
        multicall: '0x32a4F47A74a6810BD0bF861CABAb99656a75DE9E',
        uniswapV2: {
            factory: '0x689AbaeeEd3F0BB3585773192e23224CAC25Dd41',
            initCodeHash: '0x6d3f89421f83e4b62e628de8fc7ff2b014a79bf8fd8e8b0ea46e4a1d9409b67d',
        },
        coinGecko: { platform: 'tron', gasTokenId: 'tron' },
    },
    {
        id: ChainId.TRON_TESTNET,
        name: 'Tron Testnet',
        explorer: 'https://shasta.tronscan.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
        },
        kind: 'tron',
        gasToken: {
            name: 'TRX',
            symbol: 'TRX',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped TRX',
            symbol: 'WTRX',
            address: '0xf060B2655346cF3f825c3300177dfF8A2ACD89Aa',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1958.png',
            },
        },
        multicall: '0x00E08cb2cd7480DDf6c54430207dFf81cE359887',
        uniswapV2: {
            factory: '0x1dF14D5e036019F298D2a358BB234cF301E5e8e3',
            initCodeHash: '0x0e26acb4c8f8d3df2264904ab1e00efdc142a9f341741ca7e0a7ae5f9b0c0fa9',
        },
    },
    {
        id: ChainId.LINEA_TESTNET,
        name: 'Linea',
        explorer: 'https://goerli.lineascan.build',
        icons: { small: 'https://l2beat.com/icons/linea.png', large: 'https://l2beat.com/icons/linea.png' },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x2C1b868d6596a18e32E61B901E4060C872647b6C',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.LINEA_MAINNET,
        name: 'Linea',
        explorer: 'https://lineascan.build',
        icons: { small: 'https://l2beat.com/icons/linea.png', large: 'https://l2beat.com/icons/linea.png' },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
            decimals: 18,
            origin: 'linea-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
                decimals: 6,
                origin: 'linea-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0x6EF95B6f3b0F39508e3E04054Be96D5eE39eDE0d',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'linea', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.MANTLE_MAINNET,
        name: 'Mantle',
        explorer: 'https://explorer.mantle.xyz',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MNT',
            symbol: 'MNT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped MNT',
            symbol: 'WMNT',
            address: '0x78c1b0C915c4FAA5FffA6CAbf0219DA63d7f4cb8',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x09Bc4E0D864854c6aFB6eB9A9cdF58aC190D0dF9',
                decimals: 6,
                origin: 'mantle-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Wrapped Ether',
                symbol: 'WETH',
                address: '0xdEAddEaDdeadDEadDEADDEAddEADDEAddead1111',
                decimals: 18,
                origin: 'mantle-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xb55cc6B5B402437b66c13c0CEd0EF367aa7c26da',
        uniswapV2: {
            factory: '0xE5020961fA51ffd3662CDf307dEf18F9a87Cce7c',
            initCodeHash: '0x58c684aeb03fe49c8a3080db88e425fae262c5ef5bf0e8acffc0526c6e3c03a0',
        },
        coinGecko: { platform: 'mantle', gasTokenId: 'mantle' },
    },
    {
        id: ChainId.MANTLE_TESTNET,
        name: 'Mantle',
        explorer: 'https://explorer.testnet.mantle.xyz',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MNT',
            symbol: 'MNT',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BIT',
            symbol: 'WBIT',
            address: '0x8734110e5e1dcF439c7F549db740E546fea82d66',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/27075.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x272465431A6b86E3B9E5b9bD33f5D103a3F59eDb',
            initCodeHash: '0x58c684aeb03fe49c8a3080db88e425fae262c5ef5bf0e8acffc0526c6e3c03a0',
        },
    },
    {
        id: ChainId.BASE_MAINNET,
        name: 'Base',
        explorer: 'https://basescan.org',
        icons: {
            small: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/base/logo.png',
            large: 'https://raw.githubusercontent.com/allush/assets/main/images/blockchains/base/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'base-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Base Coin',
                symbol: 'USDbC',
                address: '0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA',
                decimals: 6,
                origin: 'base-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Gravity',
                symbol: 'G',
                address: '0x9C7BEBa8F6eF6643aBd725e45a4E8387eF260649',
                decimals: 18,
                origin: 'create2-mint-burn',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32120.png',
                },
            },
            {
                name: 'DROPEE',
                symbol: 'DROPEE',
                address: '0x122283fBE84a3C387B24684D452cD53aD5906C92',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33907.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33907.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0xFDa619b6d20975be80A10332cD39b9a4b0FAa8BB',
            initCodeHash: '0xb618a2730fae167f5f8ac7bd659dd8436d571872655bcb6fd11f2158c8a64a3b',
        },
        coinGecko: { platform: 'base', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.SCROLL_MAINNET,
        name: 'Scroll',
        explorer: 'https://scrollscan.com',
        icons: {
            small: 'https://res.cloudinary.com/dzkjyvmsn/image/upload/v1680688496/scroll_p8h6bl.png',
            large: 'https://res.cloudinary.com/dzkjyvmsn/image/upload/v1680688496/scroll_p8h6bl.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x5300000000000000000000000000000000000004',
            decimals: 18,
            origin: 'scroll-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x06eFdBFf2a14a7c8E15944D1F4A48F9F95F663A4',
                decimals: 6,
                origin: 'scroll-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0x1467b62A6AE5CdcB10A6a8173cfe187DD2C5a136',
                decimals: 18,
                origin: 'symbiosis',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'scroll', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.MANTA_MAINNET,
        name: 'Manta',
        explorer: 'https://pacific-explorer.manta.network',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/13631.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/13631.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x0Dc808adcE2099A9F62AA87D9670745AbA741746',
            decimals: 18,
            origin: 'manta-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xb73603C5d87fA094B7314C74ACE2e64D165016fb',
                decimals: 6,
                origin: 'manta-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'manta-pacific', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.METIS_MAINNET,
        name: 'Metis',
        explorer: 'https://explorer.metis.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'METIS',
            symbol: 'METIS',
            address: '0xDeadDeAddeAddEAddeadDEaDDEAdDeaDDeAD0000',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped METIS',
            symbol: 'WMETIS',
            address: '0x75cb093E4D61d2A2e65D8e0BBb01DE8d89b53481',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9640.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped Ether',
                symbol: 'WETH',
                address: '0x420000000000000000000000000000000000000A',
                decimals: 18,
                origin: 'metis-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'metis-andromeda', gasTokenId: 'metis-token' },
    },
    {
        id: ChainId.OKX_X1_TESTNET,
        name: 'OKX X1 Testnet',
        explorer: 'https://www.oklink.com/x1-test',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'OKB',
            symbol: 'OKB',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped OKB',
            symbol: 'WOKB',
            address: '0x67A1f4A939b477A6b7c5BF94D97E45dE87E608eF',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.MODE_MAINNET,
        name: 'Mode',
        explorer: 'https://explorer.mode.network',
        icons: {
            small: 'https://assets-global.website-files.com/64c906a6ed3c4d809558853b/64d0b081f0331ac3c64c5e4d_flav.png',
            large: 'https://assets-global.website-files.com/64c906a6ed3c4d809558853b/64d0b081f0331ac3c64c5e4d_flav.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'mode-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0xc02155946dd8C89D3D3238A6c8A64D04E2CD4500',
            initCodeHash: '0x7b58b1fadf495e5bef34e311418b22e4f729c080a333619b4318c23bc7fb4c0a',
        },
        coinGecko: { platform: 'mode', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.RSK_MAINNET,
        name: 'Rootstock',
        explorer: 'https://rootstock.blockscout.com',
        icons: {
            small: 'https://rootstock.blockscout.com/assets/favicon/favicon.ico',
            large: 'https://rootstock.blockscout.com/assets/favicon/favicon.ico',
        },
        kind: 'evm',
        addressChecksum: 'eip1191',
        gasToken: {
            name: 'RBTC',
            symbol: 'RBTC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3626.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3626.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped RBTC',
            symbol: 'WRBTC',
            address: '0x542fDA317318eBF1d3DEAf76E0b632741A7e677d',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32702.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32702.png',
            },
        },
        tokens: [
            {
                name: 'USD₮0',
                symbol: 'USD₮0',
                address: '0x779Ded0c9e1022225f8E0630b35a9b54bE713736',
                decimals: 6,
                origin: 'layerzero-oft',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
            {
                name: 'Tether USD',
                symbol: 'rUSDT',
                address: '0xef213441A85dF4d7ACbDaE0Cf78004e1E486bB96',
                decimals: 18,
                origin: 'rsk-token-bridge',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
            {
                name: 'Bridged USDC (Stargate)',
                symbol: 'USDC.e',
                address: '0x74c9f2b00581F1B11AA7ff05aa9F608B7389De67',
                decimals: 6,
                origin: 'stargate-layerzero',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'rootstock', gasTokenId: 'rootstock' },
    },
    {
        id: ChainId.MERLIN_MAINNET,
        name: 'Merlin',
        explorer: 'https://scan.merlinchain.io',
        icons: {
            small: 'https://assets.coingecko.com/asset_platforms/images/188/small/merlin-chain.jpeg?1708522313',
            large: 'https://assets.coingecko.com/asset_platforms/images/188/small/merlin-chain.jpeg?1708522313',
        },
        kind: 'evm',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BTC',
            symbol: 'WBTC',
            address: '0xF6D226f9Dc15d9bB51182815b320D3fBE324e1bA',
            decimals: 18,
            origin: 'merlin-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
            },
        },
        multicall: '0x45CFd6FB7999328F189aaD2739Fba4Be6C45E5bf',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'merlin-chain', gasTokenId: 'bitcoin' },
    },
    {
        id: ChainId.SEPOLIA_TESTNET,
        name: 'Sepolia',
        explorer: 'https://sepolia.etherscan.io',
        icons: {
            small: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
            large: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'mSymBtc',
                symbol: 'mSymBtc',
                address: '0xeD86914A9478a066d82b2bE3E5B99A38BAaE23ce',
                decimals: 8,
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x7E0987E5b3a30e3f2828572Bb659A548460a3003',
            initCodeHash: '0x4156ccc01dad273e6c65c4335c428a2ff4a4b0c95a9a228f6bfed45a069d3fe7',
        },
    },
    {
        id: ChainId.TAIKO_MAINNET,
        name: 'Taiko',
        explorer: 'https://taikoscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/31525.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/31525.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ether',
            symbol: 'WETH',
            address: '0xA51894664A773981C6C112C43ce576f315d5b1B6',
            decimals: 18,
            origin: 'taiko-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0x076f5925112b13a4D4c70fc83d9019f1854e4415',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'taiko', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.SEI_EVM_MAINNET,
        name: 'Sei v2',
        explorer: 'https://seitrace.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'SEI',
            symbol: 'SEI',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped SEI',
            symbol: 'WSEI',
            address: '0xE30feDd158A2e3b13e9badaeABaFc5516e95e8C7',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/23149.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xe15fC38F6D8c56aF07bbCBe3BAf5708A2Bf42392',
                decimals: 6,
                origin: 'circle-cctp',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'USD Coin via Noble',
                symbol: 'USDC.n',
                address: '0x3894085Ef7Ff0f0aeDf52E2A2704928d1Ec074F1',
                decimals: 6,
                origin: 'noble-ibc',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'USDT',
                symbol: 'USDT',
                address: '0xB75D0B03c06A926e488e2659DF1A861F860bD3d1',
                decimals: 6,
                origin: 'wormhole',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x71f6b49ae1558357bBb5A6074f1143c46cBcA03d',
            initCodeHash: '0x7240a7a71cc85d56ee2e5ca1c5236ce877abc9b49b4696adc94968ef43796fed',
        },
        coinGecko: { gasTokenId: 'sei-network' },
    },
    {
        id: ChainId.CRONOS_MAINNET,
        name: 'Cronos',
        explorer: 'https://cronoscan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3635.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3635.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'CRO',
            symbol: 'CRO',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3635.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3635.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped CRO',
            symbol: 'WCRO',
            address: '0x5C7F8A570d578ED84E63fdFA7b1eE72dEae1AE23',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14532.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/14532.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0xc21223249CA28397B4B6541dfFaEcC539BfF0c59',
                decimals: 6,
                origin: 'cronos-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'cronos', gasTokenId: 'crypto-com-chain' },
    },
    {
        id: ChainId.FRAXTAL_MAINNET,
        name: 'Fraxtal',
        explorer: 'https://fraxscan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'FRAX',
            symbol: 'FRAX',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped FRAX',
            symbol: 'WFRAX',
            address: '0xFc00000000000000000000000000000000000002',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/6952.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped ETH',
                symbol: 'WETH',
                address: '0xA8a59D73388D0c4344a7b0Ba287ddb654227c38a',
                decimals: 18,
                origin: 'fraxtal-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
            {
                name: 'Frax USD',
                symbol: 'frxUSD',
                address: '0xFc00000000000000000000000000000000000001',
                decimals: 18,
                origin: 'native',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36039.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36039.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0xE30521fe7f3bEB6Ad556887b50739d6C7CA667E6',
            initCodeHash: '0x676b4c9b92980c4e7823b43031b17d7299896d1cd7d147104ad8e21692123fa1',
        },
        coinGecko: { platform: 'fraxtal', gasTokenId: 'frax-share' },
    },
    {
        id: ChainId.BSQUARED_MAINNET,
        name: 'B² Network',
        explorer: 'https://explorer.bsquared.network',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/239/small/bsquared-network.jpeg?1713432732',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/239/small/bsquared-network.jpeg?1713432732',
        },
        kind: 'evm',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BTC',
            symbol: 'WBTC',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'bsquared-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3717.png',
            },
        },
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'bsquared-network', gasTokenId: 'bitcoin' },
    },
    {
        id: ChainId.CRONOS_ZK_MAINNET,
        name: 'Cronos zkEVM',
        explorer: 'https://explorer.zkevm.cronos.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'zkCRO',
            symbol: 'zkCRO',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped zkCRO',
            symbol: 'wzkCRO',
            address: '0xC1bF55EE54E16229d9b369a5502Bfe5fC9F20b6d',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33873.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xaa5b845F8C9c047779bEDf64829601d8B264076c',
                decimals: 6,
                origin: 'cronos-zkevm-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0x4c398CB4b7D4d31a54D254d8Aed09B9e8353E80E',
        uniswapV2: {
            factory: '0x50704Ac00064be03CEEd817f41E0Aa61F52ef4DC',
            initCodeHash: '0x010003b769eff14077b08cfa578449069839b9ccb7e566601190f93592d4a6bc',
        },
        coinGecko: { platform: 'cronos-zkevm', gasTokenId: 'cronos-zkevm-cro' },
    },
    {
        id: ChainId.SOLANA_MAINNET,
        name: 'Solana',
        explorer: 'https://explorer.solana.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5426.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5426.png',
        },
        kind: 'solana',
        gasToken: {
            name: 'SOL',
            symbol: 'SOL',
            address: '',
            decimals: 9,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5426.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/5426.png',
            },
        },
        multicall: '0x0000000000000000000000000000000000000000',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'solana', gasTokenId: 'solana' },
    },
    {
        id: ChainId.HYPERLIQUID_PERP_MAINNET,
        name: 'Hyperliquid',
        explorer: 'https://app.hyperliquid.xyz',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/64x64/32196.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/64x64/32196.png',
        },
        kind: 'perp',
        // Pseudo-chain with no native gas. USDC (6 decimals) is the only relevant unit.
        gasToken: {
            name: 'USDC',
            symbol: 'USDC',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.LIGHTER_MAINNET,
        name: 'Lighter',
        explorer: 'https://app.lighter.xyz',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/64x64/39125.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/64x64/39125.png',
        },
        kind: 'perp',
        // Pseudo-chain with no native gas. USDC (6 decimals) is the only relevant unit.
        gasToken: {
            name: 'USDC',
            symbol: 'USDC',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.GOAT_MAINNET,
        name: 'Goat',
        explorer: 'https://explorer.goat.network',
        icons: {
            small: 'https://cdn.prod.website-files.com/6669a2e2b7f624149423b9be/6669b090137434ab4c6d11a2_favicoin%20goat.png',
            large: 'https://cdn.prod.website-files.com/6669a2e2b7f624149423b9be/6669b090137434ab4c6d11a2_favicoin%20goat.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'BTC',
            symbol: 'BTC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Goat BTC',
            symbol: 'WGBTC',
            address: '0xbC10000000000000000000000000000000000000',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
    },
    {
        id: ChainId.SONIC_MAINNET,
        name: 'Sonic',
        explorer: 'https://sonicscan.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'S',
            symbol: 'S',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Sonic',
            symbol: 'WS',
            address: '0x039e2fB66102314Ce7b64Ce5Ce3E5183bc94aD38',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32684.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped Ethereum',
                symbol: 'WETH',
                address: '0x50c42dEAcD8Fc9773493ED674b675bE577f2634b',
                decimals: 18,
                origin: 'sonic-gateway',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'sonic', gasTokenId: 'sonic-3' },
    },
    {
        id: ChainId.ABSTRACT_MAINNET,
        name: 'Abstract',
        explorer: 'https://abscan.org',
        icons: {
            small: 'https://s3.coinmarketcap.com/dexer/token/d51628b923d63af38ff8900885c6399b.jpg',
            large: 'https://s3.coinmarketcap.com/dexer/token/d51628b923d63af38ff8900885c6399b.jpg',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped Ethereum',
            symbol: 'WETH',
            address: '0x3439153EB7AF838Ad19d56E1571FBD09333C2809',
            decimals: 18,
            origin: 'zk-stack-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xBf63C7944B1635c79a0f0eE7e07b1702837AD1F9',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'abstract', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.GNOSIS_MAINNET,
        name: 'Gnosis',
        explorer: 'https://gnosisscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1659.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1659.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'xDAI',
            symbol: 'xDAI',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8635.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/8635.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped xDAI',
            symbol: 'WXDAI',
            address: '0xe91D153E0b41518A2Ce8Dd3D7944Fa863463a97d',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9021.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/9021.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0x2a22f9c3b484c3629090FeED35F17Ff8F88f76F0',
                decimals: 6,
                origin: 'gnosis-omnibridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'Wrapped Ethereum',
                symbol: 'WETH',
                address: '0x6A023CCd1ff6F2045C3309768eAd9E68F978f6e1',
                decimals: 18,
                origin: 'gnosis-omnibridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'xdai', gasTokenId: 'xdai' },
    },
    {
        id: ChainId.BERACHAIN_MAINNET,
        name: 'Berachain',
        explorer: 'https://berascan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24647.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24647.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'BERA',
            symbol: 'BERA',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24647.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/24647.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BERA',
            symbol: 'WBERA',
            address: '0x6969696969696969696969696969696969696969',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/35608.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/35608.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped ETH',
                symbol: 'WETH',
                address: '0x2F6F07CDcf3588944Bf4C42aC74ff24bF56e7590',
                decimals: 18,
                origin: 'stargate-layerzero',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x5e705e184D233FF2A7cb1553793464a9d0C3028F',
            initCodeHash: '0x190cc7bdd70507a793b76d7bc2bf03e1866989ca7881812e0e1947b23e099534',
        },
        coinGecko: { platform: 'berachain', gasTokenId: 'berachain-bera' },
    },
    {
        id: ChainId.UNICHAIN_MAINNET,
        name: 'Unichain',
        explorer: 'https://uniscan.xyz',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/22206/thumb/unichain.png?1739323630',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/22206/thumb/unichain.png?1739323630',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'unichain-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x1F98400000000000000000000000000000000002',
            initCodeHash: '0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f',
        },
        coinGecko: { platform: 'unichain', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.SONEIUM_MAINNET,
        name: 'Soneium',
        explorer: 'https://soneium.blockscout.com',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/22200/thumb/soneium-removebg-preview.png?1737099934',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/22200/thumb/soneium-removebg-preview.png?1737099934',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'soneium-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0xC3d4fA777308412CbA0520c4034Ad3567de852dF',
            initCodeHash: '0x986d5bc7d1ebad7b6aa48b90d79ba2498e5e223dad50971c48f147ab6395bdd2',
        },
        coinGecko: { platform: 'soneium', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.OPBNB_MAINNET,
        name: 'opBNB',
        explorer: 'https://opbnb.bscscan.com',
        icons: {
            small: 'https://icons.llamao.fi/icons/chains/rsz_opbnb?w=48&h=48',
            large: 'https://icons.llamao.fi/icons/chains/rsz_opbnb?w=48&h=48',
        },
        kind: 'evm',
        gasToken: {
            name: 'BNB',
            symbol: 'BNB',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1839.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped BNB',
            symbol: 'WBNB',
            address: '0x4200000000000000000000000000000000000006',
            decimals: 18,
            origin: 'opbnb-bridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/7192.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped ETH',
                symbol: 'WETH',
                address: '0xE7798f023fC62146e8Aa1b36Da45fb70855a77Ea',
                decimals: 18,
                origin: 'opbnb-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'opbnb', gasTokenId: 'binancecoin' },
    },
    {
        id: ChainId.HYPEREVM_MAINNET,
        name: 'HyperEVM',
        explorer: 'https://www.hyperscan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32196.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32196.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'HYPE',
            symbol: 'HYPE',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32196.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/32196.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped HYPE',
            symbol: 'WHYPE',
            address: '0x5555555555555555555555555555555555555555',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/35881.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/35881.png',
            },
        },
        tokens: [
            {
                name: 'Unit ETH',
                symbol: 'UETH',
                address: '0xBe6727B535545C67d5cAa73dEa54865B92CF7907',
                decimals: 18,
                origin: 'hyperunit',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f',
                decimals: 6,
                origin: 'circle-cctp',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
            {
                name: 'ApeCoin',
                symbol: 'APE',
                address: '0xab11329560Fa9C9c860Bb21A9342215a1265BBB0',
                decimals: 18,
                origin: 'layerzero-oft',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x724412C00059bf7d6ee7d4a1d0D5cd4de3ea1C48',
            initCodeHash: '0xc83d9df19c8c8a0a1229bd3122cbb86fd8ff56f79cc6781c15999d39425466e9',
        },
        coinGecko: { platform: 'hyperevm', gasTokenId: 'hyperliquid' },
    },
    {
        id: ChainId.KATANA_MAINNET,
        name: 'Katana',
        explorer: 'https://explorer.katanarpc.com',
        icons: { small: 'https://katana.network/meta/favicon.ico', large: 'https://katana.network/meta/favicon.ico' },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0xEE7D8BCFb72bC1880D0Cf19822eB0A2e6577aB62',
            decimals: 18,
            origin: 'katana-vaultbridge',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'Wrapped ETH',
                symbol: 'WETH',
                address: '0x4200000000000000000000000000000000000006',
                decimals: 18,
                origin: 'katana-bridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                },
            },
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x203A662b0BD271A6ed5a60EdFbd04bFce608FD36',
                decimals: 6,
                origin: 'katana-vaultbridge',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0x6AEb9b27590387b8Fd0560C52f6B968C59C10Fab',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'katana', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.APECHAIN_MAINNET,
        name: 'ApeChain',
        explorer: 'https://apescan.io',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/22184/small/apechain.jpg?1729564324',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/22184/small/apechain.jpg?1729564324',
        },
        kind: 'evm',
        gasToken: {
            name: 'APE',
            symbol: 'APE',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped APE',
            symbol: 'WAPE',
            address: '0x48b62137EdfA95a428D35C09E44256a739F6B557',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/18876.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'apechain', gasTokenId: 'apecoin' },
    },
    {
        id: ChainId.PLASMA_MAINNET,
        name: 'Plasma',
        explorer: 'https://plasmascan.to',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'XPL',
            symbol: 'XPL',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped XPL',
            symbol: 'WXPL',
            address: '0x6100E367285b01F48D07953803A2d8dCA5D19873',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/36645.png',
            },
        },
        tokens: [
            {
                name: 'Tether USD',
                symbol: 'USDT0',
                address: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb',
                decimals: 6,
                origin: 'layerzero-oft',
                icons: {
                    large: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                    small: 'https://s3.openocean.finance/token_logos/logos/1642600369413_5107823985163122.jpg',
                },
            },
        ],
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'plasma', gasTokenId: 'plasma' },
    },
    {
        id: ChainId.MONAD_MAINNET,
        name: 'Monad',
        explorer: 'https://monadscan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'MON',
            symbol: 'MON',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped MON',
            symbol: 'WMON',
            address: '0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/30495.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0x754704Bc059F8C67012fEd69BC8A327a5aafb603',
                decimals: 6,
                origin: 'circle-cctp',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'monad', gasTokenId: 'monad' },
    },
    {
        id: ChainId.CITREA_MAINNET,
        name: 'Citrea',
        explorer: 'https://explorer.mainnet.citrea.xyz',
        icons: {
            small: 'https://explorer.mainnet.citrea.xyz/assets/favicon/favicon-48x48.png',
            large: 'https://explorer.mainnet.citrea.xyz/assets/favicon/favicon-48x48.png',
        },
        kind: 'evm',
        // TODO change the icon, which is Bitcoin's.
        gasToken: {
            name: 'CBTC',
            symbol: 'CBTC',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped CBTC',
            symbol: 'WCBTC',
            address: '0x3100000000000000000000000000000000000006',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1.png',
            },
        },
        multicall: '0xA738e84fdE890Bc60b99AF7ccE43990E534304de',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'citrea', gasTokenId: 'bitcoin' },
    },
    {
        id: ChainId.QUAI_MAINNET,
        name: 'Quai',
        explorer: 'https://quaiscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
        },
        kind: 'quai',
        gasToken: {
            name: 'QUAI',
            symbol: 'QUAI',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped QUAI',
            symbol: 'WQUAI',
            address: '0x006C3e2AaAE5DB1bCd11A1a097cE572312EADdBB',
            decimals: 18,
            origin: 'native',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/22354.png',
            },
        },
        multicall: '0x007898652F1670d7211dB3Be09a9A77798103343',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'quai-network', gasTokenId: 'quai-network' },
    },
    {
        id: ChainId.XLM_MAINNET,
        name: 'Stellar',
        explorer: 'https://stellarchain.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/512.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/512.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Stellar',
            symbol: 'XLM',
            address: '',
            decimals: 7,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/512.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/512.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'stellar', gasTokenId: 'stellar' },
    },
    {
        id: ChainId.XRP_MAINNET,
        name: 'XRP Ledger',
        explorer: 'https://blockexplorer.one/xrp/mainnet',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/52.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/52.png',
        },
        kind: 'other',
        gasToken: {
            name: 'XRP',
            symbol: 'XRP',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/52.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/52.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'ripple', gasTokenId: 'ripple' },
    },
    {
        id: ChainId.XMR_MAINNET,
        name: 'Monero',
        explorer: 'https://www.exploremonero.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/328.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/328.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Monero',
            symbol: 'XMR',
            address: '',
            decimals: 12,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/328.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/328.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'monero', gasTokenId: 'monero' },
    },
    {
        id: ChainId.ADA_MAINNET,
        name: 'Cardano',
        explorer: 'https://cardanoscan.io',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Cardano',
            symbol: 'ADA',
            address: '',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2010.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'cardano', gasTokenId: 'cardano' },
    },
    {
        id: ChainId.BCH_MAINNET,
        name: 'Bitcoin Cash',
        explorer: 'https://blockexplorer.one/bitcoin-cash/mainnet',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1831.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1831.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Bitcoin Cash',
            symbol: 'BCH',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1831.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1831.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'bitcoin-cash', gasTokenId: 'bitcoin-cash' },
    },
    {
        id: ChainId.SUI_MAINNET,
        name: 'Sui',
        explorer: 'https://suiscan.xyz',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/20947.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/20947.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Sui',
            symbol: 'SUI',
            address: '',
            decimals: 9,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/20947.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/20947.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'sui', gasTokenId: 'sui' },
    },
    {
        id: ChainId.CANTON_MAINNET,
        name: 'Canton',
        explorer: 'https://www.cantonscan.com',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/37263.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/37263.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Canton Coin',
            symbol: 'CC',
            address: '',
            decimals: 10,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/37263.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/37263.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'canton-network', gasTokenId: 'canton-network' },
    },
    {
        id: ChainId.DOGE_MAINNET,
        name: 'Dogecoin',
        explorer: 'https://dogechain.info',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/74.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/74.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Dogecoin',
            symbol: 'DOGE',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/74.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/74.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'dogecoin', gasTokenId: 'dogecoin' },
    },
    {
        id: ChainId.LTC_MAINNET,
        name: 'Litecoin',
        explorer: 'https://litecoinspace.org',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Litecoin',
            symbol: 'LTC',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/2.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'litecoin', gasTokenId: 'litecoin' },
    },
    {
        id: ChainId.ZCASH_MAINNET,
        name: 'Zcash',
        explorer: 'https://blockexplorer.one/zcash/mainnet',
        icons: {
            small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1437.png',
            large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1437.png',
        },
        kind: 'other',
        gasToken: {
            name: 'Zcash',
            symbol: 'ZEC',
            address: '',
            decimals: 8,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1437.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1437.png',
            },
        },
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'zcash', gasTokenId: 'zcash' },
    },
    {
        id: ChainId.TEMPO_MAINNET,
        name: 'Tempo',
        explorer: 'https://explore.tempo.xyz',
        icons: {
            small: 'https://assets.coingecko.com/markets/images/22234/small/tempo.png?1773891479',
            large: 'https://assets.coingecko.com/markets/images/22234/small/tempo.png?1773891479',
        },
        kind: 'evm',
        gasToken: {
            name: 'pathUSD',
            symbol: 'pathUSD',
            address: '0x20C0000000000000000000000000000000000000',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/39734.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/39734.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC.e',
                address: '0x20C000000000000000000000b9537d11c60E8b50',
                decimals: 6,
                origin: 'stargate-layerzero',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0x6AEb9b27590387b8Fd0560C52f6B968C59C10Fab',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'tempo', gasTokenId: '' },
    },
    {
        id: ChainId.ROBINHOOD_MAINNET,
        name: 'Robinhood',
        explorer: 'https://robinhoodchain.blockscout.com',
        icons: {
            small: 'https://cdn.robinhood.com/assets/generated_assets/hoodchain_docsite/rh_favicon_152.png',
            large: 'https://cdn.robinhood.com/assets/generated_assets/hoodchain_docsite/rh_favicon_152.png',
        },
        kind: 'evm',
        gasToken: {
            name: 'ETH',
            symbol: 'ETH',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped ETH',
            symbol: 'WETH',
            address: '0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73',
            decimals: 18,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/1027.png',
            },
        },
        tokens: [
            {
                name: 'Global Dollar',
                symbol: 'USDG',
                address: '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168',
                decimals: 6,
                origin: 'paxos',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33793.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/33793.png',
                },
            },
            {
                name: 'Symbiosis',
                symbol: 'SIS',
                address: '0x32807d54eE1570cBA97e256c59426dD80dcD9fcF',
                decimals: 18,
                origin: 'arbitrum-bridge',
                icons: {
                    large: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                    small: 'https://assets.coingecko.com/coins/images/20805/standard/sis_token.png?1788879592',
                },
            },
        ],
        multicall: '0xd8db4fb1fEf63045A443202d506Bcf30ef404160',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'robinhood', gasTokenId: 'ethereum' },
    },
    {
        id: ChainId.STABLE_MAINNET,
        name: 'Stable',
        explorer: 'https://stablescan.xyz',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/32271/small/stable.png?1765196531',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/32271/large/stable.png?1765196531',
        },
        kind: 'evm',
        // The native layer uses 18 decimals, but this token models the ERC-20 side, where USDT0 has 6.
        gasToken: {
            name: 'USDT0',
            symbol: 'USDT0',
            address: '0x779Ded0c9e1022225f8E0630b35a9b54bE713736',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38517.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38517.png',
            },
        },
        wrappedGasToken: {
            name: 'Tether USD',
            symbol: 'USDT0',
            address: '0x779Ded0c9e1022225f8E0630b35a9b54bE713736',
            decimals: 6,
            origin: 'layerzero-oft',
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38517.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/38517.png',
            },
        },
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'stable', gasTokenId: 'usdt0' },
    },
    {
        id: ChainId.ARC_MAINNET,
        name: 'Arc',
        explorer: 'https://explorer.arc.io',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/102132310/small/arc.jpg?1787556380',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/102132310/small/arc.jpg?1787556380',
        },
        kind: 'evm',
        gasToken: {
            name: 'USDC',
            symbol: 'USDC',
            address: '0x3600000000000000000000000000000000000000',
            decimals: 6,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
            },
        },
        wrappedGasToken: {
            name: 'USD Coin',
            symbol: 'USDC',
            address: '0x3600000000000000000000000000000000000000',
            decimals: 6,
            icons: {
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
            },
        },
        multicall: '0x2b7Aa8bDc40B6d3d19d0dE7480c4db8d5B6495e2',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'arc', gasTokenId: 'usd-coin' },
    },
    {
        id: ChainId.X_LAYER_MAINNET,
        name: 'XLayer',
        explorer: 'https://www.oklink.com/x-layer/evm',
        icons: {
            small: 'https://coin-images.coingecko.com/asset_platforms/images/238/small/x_logo.jpeg?1713243242',
            large: 'https://coin-images.coingecko.com/asset_platforms/images/238/small/x_logo.jpeg?1713243242',
        },
        kind: 'evm',
        gasToken: {
            name: 'OKB',
            symbol: 'OKB',
            address: '',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3897.png',
            },
        },
        wrappedGasToken: {
            name: 'Wrapped OKB',
            symbol: 'WOKB',
            address: '0xe538905cf8410324e03A5A23C1c177a474D59b2b',
            decimals: 18,
            icons: {
                small: 'https://s2.coinmarketcap.com/static/img/coins/64x64/30907.png',
                large: 'https://s2.coinmarketcap.com/static/img/coins/64x64/30907.png',
            },
        },
        tokens: [
            {
                name: 'USD Coin',
                symbol: 'USDC',
                address: '0xB6CEceAB302E2E4948951eE7843FC24E92933061',
                decimals: 6,
                origin: 'circle',
                icons: {
                    large: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                    small: 'https://s2.coinmarketcap.com/static/img/coins/128x128/3408.png',
                },
            },
        ],
        multicall: '0xcA11bde05977b3631167028862bE2a173976CA11',
        uniswapV2: {
            factory: '0x0000000000000000000000000000000000000000',
            initCodeHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        },
        coinGecko: { platform: 'x-layer', gasTokenId: 'okb' },
    },
]

/**
 * Every chain that sdk-types knows, parsed when this module loads. The list keeps the order of 0.0.69's global chain
 * list, which the deprecated `chains` gives (svc-symbiosis-api task rdyrn, State).
 */
export const CHAIN_DATA: readonly ChainData[] = z.array(chainDataSchema).parse(CHAIN_DATA_INPUT)

const byId = new Map(CHAIN_DATA.map((data) => [data.id, data]))

/** Returns the CHAIN_DATA entry of the given chain. Errors when sdk-types has no data for that chain. */
export function chainData(chainId: ChainId): ChainData {
    const found = byId.get(chainId)
    if (!found) throw new Error(`sdk-types has no data of chain ${chainId}`)
    return found
}
