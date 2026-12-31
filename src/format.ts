import { assert } from './assert'

export function percent(rate: number, digits = 1): string {
    assert(!Number.isNaN(rate), 'the rate is not a number')
    assert(digits >= 0, 'the digit count is negative')

    return (rate * 100).toFixed(digits)
}

export function thousands(value: number): string {
    assert(!Number.isNaN(value), 'the value is not a number')

    return (value / 1000).toFixed(1)
}
