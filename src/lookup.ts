import { reactive } from 'vue'

import type { PlayerProfile } from './api'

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
    } catch {
        return []
    }
}

function recentStore(entries: string[]): void {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(entries))
}

export let lookup = reactive<LookupState>({
    error: '',
    notice: '',
    profile: null,
    recent: recentLoad(),
    riotId: '',
})

export function recentAdd(riotId: string): void {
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
    lookup.recent = lookup.recent.filter((entry) => entry !== riotId)

    recentStore(lookup.recent)
}
