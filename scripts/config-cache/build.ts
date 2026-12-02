import { parseConfigName } from '../../src/crosschain/config'
import { Builder } from './builder'

const env = parseConfigName(process.env.ENV)

;(async () => {
    console.log(`start building config for env:${env}`)
    await new Builder(env).build()
    console.log(`env ${env} was rebuilt`)
})().catch((e) => {
    console.error(e)
    process.exit(1)
})
