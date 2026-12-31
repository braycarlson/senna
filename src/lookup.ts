import { reactive } from 'vue'

import type { PlayerProfile } from './api'
import { assert } from './assert'

const RECENT_SEARCHES_MAX = 8
const RECENT_STORAGE_KEY = 'senna.recent-searches'

interface LookupState {
    error: string
    notice: string
    profile: PlayerProfile | null
    recent: string[]
    riotId: string
}

function recentLoad(): string[] {
    let raw = localStorage.getItem(RECENT_STORAGE_KEY)

    if (!raw) return []

    try {
        let parsed: unknown = JSON.parse(raw)

        if (!Array.isArray(parsed)) return []

        return parsed
            .filter((entry): entry is string => typeof entry === 'string')
            .slice(0, RECENT_SEARCHES_MAX)
    } catch (error) {
        console.error('recent searches load failed', error)

        return []
    }
}

function recentStore(entries: string[]): void {
    assert(entries.length <= RECENT_SEARCHES_MAX, 'there are too many recent searches')

    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(entries))
}

export const lookup = reactive<LookupState>({
    error: '',
    notice: '',
    profile: null,
    recent: recentLoad(),
    riotId: '',
})

export function recentAdd(riotId: string): void {
    assert(riotId.includes('#'), 'the riot id has no tag')

    let normalized = riotId.trim()

    if (!normalized) return

    let entries = lookup.recent.filter(
        (entry) => entry.toLowerCase() !== normalized.toLowerCase(),
    )

    entries.unshift(normalized)

    lookup.recent = entries.slice(0, RECENT_SEARCHES_MAX)

    recentStore(lookup.recent)
}

export function recentRemove(riotId: string): void {
    assert(lookup.recent.includes(riotId), 'the riot id is not a recent search')

    lookup.recent = lookup.recent.filter((entry) => entry !== riotId)

    recentStore(lookup.recent)
}
