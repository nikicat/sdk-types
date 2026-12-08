import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

/**
 * Returns the type names that a cast outside src/addresses.ts could make an address with. These are each exported type
 * that is branded or a union with a branded member, and each exported map of such types, by its own name, by each of its
 * keys and by its key type.
 */
function addressCastTargets(): string[] {
    const path = fileURLToPath(new URL('./addresses.ts', import.meta.url))
    const program = ts.createProgram([path], { strict: true, noEmit: true, skipLibCheck: true })
    const checker = program.getTypeChecker()
    const source = program.getSourceFile(path)
    const brand = source?.statements.find((node) => ts.isTypeAliasDeclaration(node) && node.name.text === 'Brand')
    const module = source && checker.getSymbolAtLocation(source)
    if (!brand || !module) throw new Error('src/addresses.ts declares no Brand, or exports nothing')

    const isBranded = (type: ts.Type) =>
        type
            .getProperties()
            .some((property) => property.declarations?.some((node) => ts.findAncestor(node, (n) => n === brand)))
    const isAddress = (type: ts.Type) => isBranded(type) || (type.isUnion() && type.types.some(isBranded))

    return checker.getExportsOfModule(module).flatMap((symbol) => {
        const declaration = symbol.declarations?.find(ts.isTypeAliasDeclaration)
        if (!declaration) return []
        const name = symbol.name
        const type = checker.getDeclaredTypeOfSymbol(symbol)
        if (isAddress(type)) return [name]
        const entries = type.getProperties()
        if (entries.length === 0 || !entries.every((entry) => isAddress(checker.getTypeOfSymbol(entry)))) return []
        const keyType = ts.isMappedTypeNode(declaration.type) ? declaration.type.typeParameter.constraint : undefined
        const key = keyType?.getText() ?? `keyof ${name}`
        return [name, ...entries.map((entry) => `${name}['${entry.name}']`), `${name}[${key}]`]
    })
}

describe('the lint rule against a cast to an address type', () => {
    const eslint = new ESLint()
    const targets = addressCastTargets()

    it('probes the unions and the map, not only the branded types', () => {
        expect(targets).toEqual(
            expect.arrayContaining([
                'TokenAddress',
                'ChainAccountAddress',
                "AccountAddressOf['tron']",
                'AccountAddressOf[ChainKind]',
            ])
        )
    })

    it.each(targets)('refuses a cast to %s outside src/addresses.ts', async (type) => {
        const [result] = await eslint.lintText(`export const address = '' as ${type}\n`, { filePath: 'src/probe.ts' })
        expect(result.messages.map((message) => message.ruleId)).toContain('no-restricted-syntax')
    })
})
