import { getCreate2Address } from '@ethersproject/address'
import { concat, hexDataSlice, hexZeroPad } from '@ethersproject/bytes'
import { keccak256 as keccak256Bytes } from '@ethersproject/keccak256'
import { keccak256, pack } from '@ethersproject/solidity'
import { toUtf8Bytes } from '@ethersproject/strings'
import invariant from 'tiny-invariant'

import { type EvmAddress, parseEvmAddress, type TokenAddress } from '../addresses'
import type { BytesLike, ChainData, Create2Derivation } from '../crosschain/types'
import { SdkError } from '../errors'
import { memoize2 } from '../utils'

/**
 * Returns the address of a chain's Uniswap V2 pair of two tokens, given in either order. Errors when the two addresses
 * are the same. On a chain whose data lists its pairs, errors with SdkError when the list has no pair of the two.
 */
export type PairAddressOf = (tokenA: TokenAddress, tokenB: TokenAddress) => EvmAddress

/** Checks whether address `a` sorts before `b` as a Uniswap V2 pair's token0 does, whatever their case. */
export function addressSortsBefore(a: TokenAddress, b: TokenAddress): boolean {
    return a.toLowerCase() < b.toLowerCase()
}

/**
 * Returns the function that gives a chain's Uniswap V2 pair addresses. They are the pairs that the chain's data lists,
 * or else its factory's CREATE2 addresses (svc-symbiosis-api task rdyrn, State).
 */
export function pairAddressesOf(data: ChainData): PairAddressOf {
    const ofSorted = sortedPairAddressesOf(data)
    return (tokenA, tokenB) => {
        invariant(tokenA !== tokenB, 'ADDRESSES')
        return addressSortsBefore(tokenA, tokenB) ? ofSorted(tokenA, tokenB) : ofSorted(tokenB, tokenA)
    }
}

type Create2 = (from: EvmAddress, salt: BytesLike, initCodeHash: BytesLike) => EvmAddress

const create2Of: Record<Create2Derivation, Create2> = {
    evm: getEvmCreate2Address,
    zksync: getZkCreate2Address,
    tron: getTronCreate2Address,
}

// Takes token0 first, as the CREATE2 salt needs.
function sortedPairAddressesOf(data: ChainData): (token0: TokenAddress, token1: TokenAddress) => EvmAddress {
    const { uniswapV2 } = data
    if ('pairs' in uniswapV2) {
        return (token0, token1) => {
            const found = uniswapV2.pairs.find((pair) => {
                const tokens: TokenAddress[] = [pair.token0, pair.token1]
                return tokens.includes(token0) && tokens.includes(token1)
            })
            if (!found) throw new SdkError(`Chain ${data.id} lists no Uniswap V2 pair of ${token0} and ${token1}`)
            return found.pair
        }
    }
    const create2 = create2Of[uniswapV2.create2 ?? (data.kind === 'tron' ? 'tron' : 'evm')]
    return memoize2((token0: TokenAddress, token1: TokenAddress) =>
        create2(
            uniswapV2.factory,
            keccak256(['bytes'], [pack(['address', 'address'], [token0, token1])]),
            uniswapV2.initCodeHash
        )
    )
}

function addressOfHash(parts: BytesLike[]): EvmAddress {
    return parseEvmAddress(hexDataSlice(keccak256Bytes(concat(parts)), 12))
}

// zkSync Era's CREATE2: keccak256(keccak256("zksyncCreate2") ‖ sender ‖ salt ‖ bytecodeHash ‖
// keccak256(constructor input))[12:].
const ZKSYNC_CREATE2_PREFIX = keccak256Bytes(toUtf8Bytes('zksyncCreate2'))
const EMPTY_INPUT_HASH = keccak256Bytes('0x')

/**
 * Returns the zkSync Era CREATE2 address of a contract whose constructor takes no input. initCodeHash is the
 * contract's bytecode hash.
 */
export function getZkCreate2Address(from: EvmAddress, salt: BytesLike, initCodeHash: BytesLike): EvmAddress {
    return addressOfHash([ZKSYNC_CREATE2_PREFIX, hexZeroPad(from, 32), salt, initCodeHash, EMPTY_INPUT_HASH])
}

/** Returns Tron's CREATE2 address, which hashes 0x41 in front of the sender. */
function getTronCreate2Address(from: EvmAddress, salt: BytesLike, initCodeHash: BytesLike): EvmAddress {
    return addressOfHash(['0x41', from, salt, initCodeHash])
}

function getEvmCreate2Address(from: EvmAddress, salt: BytesLike, initCodeHash: BytesLike): EvmAddress {
    return parseEvmAddress(getCreate2Address(from, salt, initCodeHash))
}
