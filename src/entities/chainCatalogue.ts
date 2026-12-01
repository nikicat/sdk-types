import type { ChainId } from '../constants'
import { CHAIN_DATA } from '../crosschain/chainData'
import type { ChainData } from '../crosschain/types'
import { SdkError } from '../errors'
import { Chain } from './chain'

/**
 * Every chain whose data sdk-types has, as `Chain`s: partner chains and testnets included, whether a deployment lists
 * them or not. A deployment's own chains are its `DeployedChain`s (`deployment.chain(id)`); the catalogue is for code
 * that covers every known chain, such as a list of all gas tokens.
 */
export class ChainCatalogue {
    static #shipped: ChainCatalogue | undefined

    readonly #chains: readonly Chain[]
    readonly #byId: ReadonlyMap<ChainId, Chain>

    public constructor(data: readonly ChainData[]) {
        this.#chains = data.map((chainData) => new Chain(chainData))
        this.#byId = new Map(this.#chains.map((chain) => [chain.id, chain]))
    }

    /**
     * The catalogue of CHAIN_DATA. Built on first use, not when the module loads, because the modules that read it are in
     * an import cycle with Chain and Token.
     */
    public static shipped(): ChainCatalogue {
        ChainCatalogue.#shipped ??= new ChainCatalogue(CHAIN_DATA)
        return ChainCatalogue.#shipped
    }

    /** The catalogue's chains, in the order of its data. */
    public chains(): Chain[] {
        return [...this.#chains]
    }

    /** Returns the chain of `chainId`. Errors when the catalogue has no such chain. */
    public chain(chainId: ChainId): Chain {
        const chain = this.findChain(chainId)
        if (!chain) throw new SdkError(`Chain ${chainId} is not known to sdk-types`)
        return chain
    }

    public findChain(chainId: ChainId): Chain | undefined {
        return this.#byId.get(chainId)
    }
}
