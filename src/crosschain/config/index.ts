import { SdkError } from '../../errors'
import { config as beta } from './beta'
import { config as dev } from './dev'
import { config as mainnet } from './mainnet'
import { config as testnet } from './testnet'

export { beta, dev, mainnet, testnet }

/** The shipped deployments' configs by name. */
export const shippedConfigs = { dev, testnet, beta, mainnet }

export type ConfigName = keyof typeof shippedConfigs

/** The shipped deployments' names. */
export const configNames = Object.keys(shippedConfigs) as ConfigName[]

/** Errors when the name is not a shipped deployment's. */
export function parseConfigName(name: string | undefined): ConfigName {
    const known = configNames.find((configName) => configName === name)
    if (!known) throw new SdkError(`Unknown config name ${name}. The shipped ones are ${configNames.join(', ')}`)
    return known
}
