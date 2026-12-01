import { chainTable } from './chainTable'

/**
 * @deprecated Use the chain's `gasToken`: a deployment's chain (`deployment.chain(id).gasToken`), or for every known
 * chain the catalogue's (`ChainCatalogue.shipped().chains()`).
 */
export const GAS_TOKEN = chainTable((chain) => chain.gasToken)
