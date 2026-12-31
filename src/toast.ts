import { reactive } from 'vue'

import { assert } from './assert'

interface ToastEntry {
    text: string
    kind: 'ok' | 'error'
}

interface ToastState {
    current: ToastEntry | null
    timer: number
}

export const toast = reactive<ToastState>({ current: null, timer: 0 })

export function toastShow(text: string, kind: 'ok' | 'error' = 'ok', durationMs = 6000): void {
    assert(text.length > 0, 'the toast has no text')
    assert(durationMs > 0, 'the toast duration is not positive')

    toast.current = { text, kind }

    window.clearTimeout(toast.timer)
    toast.timer = window.setTimeout(() => (toast.current = null), durationMs)
}
