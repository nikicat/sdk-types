import { chainTable } from './chainTable'

/**
 * @deprecated Use the chain's `gasToken`. Take the chain from a deployment (`deployment.chain(id)`), or from the
 * catalogue of every known chain (`ChainCatalogue.shipped().chain(id)`).
 */
export const GAS_TOKEN = chainTable((chain) => chain.gasToken)
