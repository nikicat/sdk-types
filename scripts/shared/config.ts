import { ChainId } from '../../src/constants'
import type { ChainConfig, Config } from '../../src/crosschain/types'

/** Returns the chain's name in ChainId, such as ETH_MAINNET, or its id when ChainId has no name for it. */
export function chainName(id: ChainId): string {
    return ChainId[id] ?? String(id)
}

/** Returns the config's chain `chainId`. Errors when the config has no such chain. */
export function chainConfigOf(config: Config, chainId: ChainId): ChainConfig {
    const chain = config.chains.find((item) => item.id === chainId)
    if (!chain) throw new Error(`The config has no chain ${chainId}`)
    return chain
}
