class AssertionError extends Error {
    override name = 'AssertionError'
}

function invariant(isSatisfied: boolean): asserts isSatisfied {
    if (!isSatisfied) throw new AssertionError('the assertion has no message')
}

export function assert(isSatisfied: boolean, message: string): asserts isSatisfied {
    invariant(message.length > 0)

    if (!isSatisfied) throw new AssertionError(message)
}
