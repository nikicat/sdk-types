import { describe, expect, it } from 'vitest'

import {
    CF_ARB_ETH,
    CF_ARB_USDC,
    CF_BTC_BTC,
    CF_ETH_ETH,
    CF_ETH_USDC,
    CF_SOL_SOL,
    CF_SOL_USDC,
    CF_TRON_TRX,
    CF_TRON_USDT,
    type ChainFlipToken,
    SOLANA_USDC_PLACEHOLDER_ADDRESS,
} from './constants'

describe('SOLANA_USDC_PLACEHOLDER_ADDRESS', () => {
    it("is the address of ChainFlip's Solana USDC", () => {
        expect(CF_SOL_USDC.token.address).toBe(SOLANA_USDC_PLACEHOLDER_ADDRESS)
    })
})

const cfTokens: Record<string, ChainFlipToken> = {
    CF_BTC_BTC,
    CF_ETH_ETH,
    CF_ETH_USDC,
    CF_ARB_ETH,
    CF_ARB_USDC,
    CF_SOL_SOL,
    CF_SOL_USDC,
    CF_TRON_USDT,
    CF_TRON_TRX,
}

describe('CF_* ChainFlip tokens', () => {
    it('keep the chain names consumers read', () => {
        expect(Object.fromEntries(Object.entries(cfTokens).map(([name, token]) => [name, token.chain]))).toEqual({
            CF_BTC_BTC: 'Bitcoin',
            CF_ETH_ETH: 'Ethereum',
            CF_ETH_USDC: 'Ethereum',
            CF_ARB_ETH: 'Arbitrum',
            CF_ARB_USDC: 'Arbitrum',
            CF_SOL_SOL: 'Solana',
            CF_SOL_USDC: 'Solana',
            CF_TRON_USDT: 'Tron',
            CF_TRON_TRX: 'Tron',
        })
    })
})
