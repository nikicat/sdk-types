import { describe, expect, it } from 'vitest'

import { buildInDependencyOrder, memoize, memoize2, once } from './utils'

describe('once', () => {
    it('computes on the first call only, an undefined value too', () => {
        let calls = 0
        const value = once(() => {
            calls += 1
            return undefined
        })
        expect(calls).toBe(0)
        expect(value()).toBeUndefined()
        expect(value()).toBeUndefined()
        expect(calls).toBe(1)
    })
})

describe('memoize', () => {
    it('computes once for each argument, an undefined value too', () => {
        const calls: (string | undefined)[] = []
        const value = memoize((key: string | undefined) => {
            calls.push(key)
            return key && key.toUpperCase()
        })
        expect(value('a')).toBe('A')
        expect(value('a')).toBe('A')
        expect(value(undefined)).toBeUndefined()
        expect(value(undefined)).toBeUndefined()
        expect(calls).toEqual(['a', undefined])
    })
})

describe('memoize2', () => {
    it('computes once for each pair of arguments, an undefined value too', () => {
        const calls: [string, number][] = []
        const value = memoize2((a: string, b: number) => {
            calls.push([a, b])
            return b === 0 ? undefined : `${a}${b}`
        })
        expect(value('x', 1)).toBe('x1')
        expect(value('x', 1)).toBe('x1')
        expect(value('x', 2)).toBe('x2')
        expect(value('y', 1)).toBe('y1')
        expect(value('x', 0)).toBeUndefined()
        expect(value('x', 0)).toBeUndefined()
        expect(calls).toEqual([
            ['x', 1],
            ['x', 2],
            ['y', 1],
            ['x', 0],
        ])
    })
})

describe('buildInDependencyOrder', () => {
    const cycle = (key: string): never => {
        throw new Error(`cycle at ${key}`)
    }

    it('returns the values in the order of the keys, each made after the one it depends on', () => {
        const dependencies: Record<string, string | undefined> = { a: 'c', b: undefined, c: 'b' }
        const made: string[] = []
        const values = buildInDependencyOrder(
            ['a', 'b', 'c'],
            (key, valueOf) => {
                const dependency = dependencies[key]
                const value = dependency === undefined ? key : `${key}<${valueOf(dependency)}`
                made.push(key)
                return value
            },
            cycle
        )
        expect(values).toEqual(['a<c<b', 'b', 'c<b'])
        expect(made).toEqual(['b', 'c', 'a'])
    })

    it('makes a value once when several keys depend on it', () => {
        type Node = { key: string; base?: Node }
        let calls = 0
        const values = buildInDependencyOrder<string, Node>(
            ['x', 'y', 'base'],
            (key, valueOf) => {
                calls += 1
                return key === 'base' ? { key } : { key, base: valueOf('base') }
            },
            cycle
        )
        expect(calls).toBe(3)
        expect(values[0].base).toBe(values[2])
        expect(values[1].base).toBe(values[2])
    })

    it('calls onCycle with the key that depends on itself', () => {
        const dependencies: Record<string, string> = { a: 'b', b: 'a' }
        expect(() =>
            buildInDependencyOrder(['a', 'b'], (key, valueOf): string => valueOf(dependencies[key]), cycle)
        ).toThrow('cycle at a')
    })
})
