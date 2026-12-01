import type { ChainId } from '../constants'
import { SdkError } from '../errors'
import { once } from '../utils'
import type { Chain } from './chain'
import { ChainCatalogue } from './chainCatalogue'

const all = once(() => ChainCatalogue.shipped().chains())
const readOnly = (): never => {
    throw new SdkError('The deprecated `chains` is read-only')
}

/**
 * Every chain sdk-types knows, in the order of CHAIN_DATA. Errors when a caller writes to it.
 * @deprecated Take the chains from a deployment (`deployment.chains()`), or from the catalogue of every known chain
 * (`ChainCatalogue.shipped().chains()`).
 */
export const chains: Chain[] = new Proxy([] as Chain[], {
    get: (_, key) => Reflect.get(all(), key),
    has: (_, key) => Reflect.has(all(), key),
    ownKeys: () => Reflect.ownKeys(all()),
    getOwnPropertyDescriptor: (_, key) => Reflect.getOwnPropertyDescriptor(all(), key),
    set: readOnly,
    deleteProperty: readOnly,
    defineProperty: readOnly,
})

/**
 * @deprecated Take the chain from a deployment (`deployment.findChain(id)`), or from the catalogue of every known chain
 * (`ChainCatalogue.shipped().findChain(id)`).
 */
export const getChainById = (chainId: ChainId | undefined): Chain | undefined =>
    chainId ? ChainCatalogue.shipped().findChain(chainId) : undefined
