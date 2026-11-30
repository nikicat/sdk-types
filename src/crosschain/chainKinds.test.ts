import { describe, expect, it } from 'vitest'

import { ChainId } from '../constants'
import { isEvmChainId, isTronChainId } from './chainKinds'

const UNKNOWN_CHAIN_ID = 999_999_999 as ChainId

describe('isEvmChainId', () => {
    it('says true for an EVM chain and false for another kind, or for no chain id', () => {
        expect(isEvmChainId(ChainId.ETH_MAINNET)).toBe(true)
        expect(isEvmChainId(ChainId.TRON_MAINNET)).toBe(false)
        expect(isEvmChainId(undefined)).toBe(false)
    })

    it('says true for a chain id that sdk-types does not know, as 0.0.69 did', () => {
        expect(isEvmChainId(UNKNOWN_CHAIN_ID)).toBe(true)
        expect(isTronChainId(UNKNOWN_CHAIN_ID)).toBe(false)
    })
})
