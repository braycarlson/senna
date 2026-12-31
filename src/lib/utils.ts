import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

import { assert } from '../assert'

export function cn(...inputs: ClassValue[]): string {
    assert(inputs.length > 0, 'the class list is empty')

    return twMerge(clsx(inputs))
}
