import { ChainId } from './constants'
import { shippedChainTable } from './crosschain/deployment'
import type { GatewayRouter } from './crosschain/types'

const APPROVABLE_METAROUTERS: Partial<Record<ChainId, GatewayRouter>> = shippedChainTable(
    (chainConfig) => chainConfig.approvableMetaRouter
)

/** @deprecated Read `approvableMetaRouter` from the deployment's chain config (`deployment.chain(id).config`) instead. */
export function getApprovableMetaRouter(chainId: ChainId): GatewayRouter | undefined {
    return APPROVABLE_METAROUTERS[chainId]
}
