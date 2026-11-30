import { describe, expect, it } from 'vitest'

import { ChainId } from '../constants'
import { chainData } from '../crosschain/chainData'
import { hardhatAddresses } from '../testing/localChain.fixture'
import { Chain } from './chain'
import { TokenAmount } from './fractions'
import { Pair } from './pair'
import { Route } from './route'
import { Token } from './token'

const eth = new Chain(chainData(ChainId.ETH_MAINNET))
const [a, b, c] = hardhatAddresses.map((address) => new Token(eth, { chainId: eth.id, address, decimals: 18 }))
const pairOf = (x: Token, y: Token) =>
    new Pair(new TokenAmount(x, '1000000'), new TokenAmount(y, '1000000'), eth.pairAddress(x, y))
const [ab, bc] = [pairOf(a, b), pairOf(b, c)]

describe('Route', () => {
    it('passes through its pairs from input to output, on its chain', () => {
        const route = new Route(eth, [ab, bc], a, c)
        expect(route.path).toEqual([a, b, c])
        expect(route.chain).toBe(eth)
        expect(route.chainId).toBe(ChainId.ETH_MAINNET)
        expect(new Route([ab, bc], a, c).chain).toBe(eth)
    })

    it('errors when the pairs are empty, on another chain, or do not lead from input to output', () => {
        const bsc = new Chain(chainData(ChainId.BSC_MAINNET))
        expect(() => new Route(eth, [], a, c)).toThrow('PAIRS')
        expect(() => new Route(bsc, [ab, bc], a, c)).toThrow('CHAIN_IDS')
        expect(() => new Route(eth, [ab, bc], c, a)).toThrow('INPUT')
        expect(() => new Route(eth, [ab, bc], a, b)).toThrow('OUTPUT')
    })
})
