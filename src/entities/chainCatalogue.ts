import type { ChainId } from '../constants'
import { CHAIN_DATA } from '../crosschain/chainData'
import type { ChainData } from '../crosschain/types'
import { SdkError } from '../errors'
import { once } from '../utils'
import { Chain } from './chain'

/**
 * Plain chains by id, without a deployment's setup. Code that covers every chain sdk-types knows reads the shipped
 * catalogue, and code that works with one deployment reads that deployment's chains (README, "Deployments and chains
 * (0.1.0)"; svc-symbiosis-api task cxhbd, Decisions).
 */
export class ChainCatalogue {
    // Built on first use: this module, chain.ts and token.ts import each other, so Chain is not yet defined while
    // this module loads.
    static readonly #shipped = once(() => new ChainCatalogue(CHAIN_DATA))

    readonly #chains: readonly Chain[]
    readonly #byId: ReadonlyMap<ChainId, Chain>

    /** Errors when two of the chains have one id. */
    public constructor(data: readonly ChainData[]) {
        this.#chains = data.map((chainData) => new Chain(chainData))
        const byId = Map.groupBy(this.#chains, (chain) => chain.id)
        const repeated = [...byId].filter(([, chains]) => chains.length > 1).map(([id]) => id)
        if (repeated.length > 0) {
            throw new SdkError(`The catalogue lists chain ${repeated.join(', ')} more than once`)
        }
        this.#byId = new Map([...byId].map(([id, [chain]]) => [id, chain]))
    }

    /** Returns the catalogue of every chain in CHAIN_DATA, the same one on every call. */
    public static shipped(): ChainCatalogue {
        return ChainCatalogue.#shipped()
    }

    /** Returns the catalogue's chains, in the order of its data. */
    public chains(): Chain[] {
        return [...this.#chains]
    }

    /** Returns the chain of `chainId`. Errors when the catalogue has no such chain. */
    public chain(chainId: ChainId): Chain {
        const chain = this.findChain(chainId)
        if (!chain) throw new SdkError(`The catalogue has no chain ${chainId}`)
        return chain
    }

    public findChain(chainId: ChainId): Chain | undefined {
        return this.#byId.get(chainId)
    }
}
