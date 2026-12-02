import { StaticJsonRpcProvider } from '@ethersproject/providers'

import type { ChainConfig } from '../../src/crosschain/types'

/**
 * Returns a provider for the chain's EVM JSON-RPC endpoint. On a Tron chain, that endpoint is the chain's `rpc` plus
 * `/jsonrpc`.
 */
export function evmProvider(chainConfig: ChainConfig): StaticJsonRpcProvider {
    const url = chainConfig.chain.kind === 'tron' ? `${chainConfig.rpc}/jsonrpc` : chainConfig.rpc
    return new StaticJsonRpcProvider(url, chainConfig.id)
}
