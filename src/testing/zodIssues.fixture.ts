import { ZodError } from 'zod'

/**
 * Returns the path and message of each issue in the ZodError that `parse` throws. Errors when `parse` returns, or
 * throws another error.
 */
export function zodIssues(parse: () => unknown): { path: PropertyKey[]; message: string }[] {
    try {
        parse()
    } catch (error) {
        if (error instanceof ZodError) return error.issues.map(({ path, message }) => ({ path, message }))
        throw error
    }
    throw new Error('parsed')
}
