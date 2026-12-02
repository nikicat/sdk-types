import type { BigNumber } from 'ethers'

import { type EvmAddress, parseEvmAddress, ZeroEvmAddress } from '../../src/addresses'
import type { ChainId } from '../../src/constants'
import type { TokenAddress } from '../../src/crosschain/types'
import type { Fabric, OmniPool } from '../config-cache/contracts'
import { getMulticall, tryAggregateChunked } from '../config-cache/multicall'

/**
 * Returns each token's synthetic on the fabric's chain (the fabric's getSyntRepresentation), or undefined where the
 * fabric has none. Errors when a call fails.
 */
export async function synthsOf(
    fabric: Fabric,
    tokens: readonly { chainId: ChainId; address: TokenAddress }[]
): Promise<(EvmAddress | undefined)[]> {
    const multicall = await getMulticall(fabric.provider)
    const calls = tokens.map((token) => ({
        target: fabric.address,
        callData: fabric.interface.encodeFunctionData('getSyntRepresentation', [token.address, token.chainId]),
    }))
    const results = await tryAggregateChunked(multicall, calls)
    return results.map(({ success, returnData }, i) => {
        if (!success) {
            const token = tokens[i]
            throw new Error(
                `getSyntRepresentation failed for ${token.chainId}:${token.address} on fabric ${fabric.address}`
            )
        }
        const synth = parseEvmAddress(fabric.interface.decodeFunctionResult('getSyntRepresentation', returnData)[0])
        return synth === ZeroEvmAddress ? undefined : synth
    })
}

/** An omni pool's asset at an index, as the pool's indexToAsset gives it. */
export type PoolAsset = {
    index: number
    token: EvmAddress
    active: boolean
    cash: BigNumber
    liability: BigNumber
}

/** Returns every asset of the pool, active or not, in the order of their indexes. Errors when a call fails. */
export async function poolAssets(pool: OmniPool): Promise<PoolAsset[]> {
    const multicall = await getMulticall(pool.provider)
    const last = (await pool.lastIndex()).toNumber()
    const calls = [...Array(last).keys()].map((index) => ({
        target: pool.address,
        callData: pool.interface.encodeFunctionData('indexToAsset', [index]),
    }))
    const results = await tryAggregateChunked(multicall, calls)
    return results.map(({ success, returnData }, index) => {
        if (!success) throw new Error(`indexToAsset(${index}) failed for pool ${pool.address}`)
        const { token, active, cash, liability } = pool.interface.decodeFunctionResult('indexToAsset', returnData)
        return { index, token: parseEvmAddress(token), active, cash, liability }
    })
}
