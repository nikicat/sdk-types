import { describe, expect, it, vi } from 'vitest'

import { ChainId } from '../constants'
import { CHAIN_DATA } from '../crosschain/chainData'
import { Deployment } from '../crosschain/deployment'
import { SdkError } from '../errors'
import { localChainData } from '../testing/localChain.fixture'
import { ChainCatalogue } from './chainCatalogue'
import { chains, getChainById } from './chainList'
import { GAS_TOKEN } from './gasToken'
import { WETH } from './token'

describe('ChainCatalogue', () => {
    const catalogue = ChainCatalogue.shipped()

    it("gives every chain of CHAIN_DATA, in its order, the deployments' and the others'", () => {
        expect(catalogue.chains().map((chain) => chain.id)).toEqual(CHAIN_DATA.map((data) => data.id))
        const mainnet = Deployment.named('mainnet')
        const outside = catalogue.chains().filter((chain) => !mainnet.findChain(chain.id))
        expect(outside.map((chain) => chain.id)).toContain(ChainId.SEPOLIA_TESTNET)
    })

    it('is built once, and gives copies of its list', () => {
        expect(ChainCatalogue.shipped()).toBe(catalogue)
        const list = catalogue.chains()
        list.pop()
        expect(catalogue.chains()).toHaveLength(CHAIN_DATA.length)
    })

    it('finds a chain by id, and errors or gives undefined for an unknown one', () => {
        expect(catalogue.chain(ChainId.ETH_MAINNET).name).toBe('Ethereum')
        expect(catalogue.findChain(ChainId.ETH_MAINNET)).toBe(catalogue.chain(ChainId.ETH_MAINNET))
        const own = new ChainCatalogue([localChainData()])
        expect(own.findChain(ChainId.ETH_MAINNET)).toBeUndefined()
        expect(() => own.chain(ChainId.ETH_MAINNET)).toThrow(SdkError)
    })

    it('is read by the deprecated chains as one copy, not a copy per element', () => {
        const copies = vi.spyOn(ChainCatalogue.prototype, 'chains')
        for (const chain of chains) expect(chain).toBeDefined()
        expect(copies.mock.calls.length).toBeLessThanOrEqual(1)
        copies.mockRestore()
    })

    it('is what the deprecated tables read', () => {
        expect([...chains]).toEqual(catalogue.chains())
        for (const chain of catalogue.chains()) {
            expect(getChainById(chain.id)).toBe(chain)
            expect(GAS_TOKEN[chain.id]).toBe(chain.gasToken)
            if (chain.wrappedGasToken) expect(WETH[chain.id]).toBe(chain.wrappedGasToken)
        }
    })

    it("builds a catalogue of one's own data", () => {
        const own = new ChainCatalogue([localChainData()])
        expect(own.chains().map((chain) => chain.id)).toEqual([localChainData().id])
    })

    it('errors when two of its chains have one id', () => {
        expect(() => new ChainCatalogue([localChainData(), localChainData()])).toThrow(SdkError)
    })
})
