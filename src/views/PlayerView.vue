<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { RefreshCw, Search, Users, X } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiPlayer, apiPlayerRefresh, settingsGet } from '../api'
import PageHeading from '../components/PageHeading.vue'
import PlayerPanel from '../components/PlayerPanel.vue'
import StatusPane from '../components/StatusPane.vue'
import { lookup, recentAdd, recentRemove } from '../lookup'

const REFRESH_POLL_INTERVAL_MS = 30_000
const REFRESH_POLL_TRIES_MAX = 10

let loading = ref(false)
let refreshing = ref(false)

let pollTimer: number | undefined
let pollTries = 0

function parsed(): [string, string] | null {
    let raw = lookup.riotId.trim()
    let separator = raw.lastIndexOf('#')

    if (separator <= 0 || separator === raw.length - 1) return null

    return [raw.slice(0, separator), raw.slice(separator + 1)]
}

function pollStop(): void {
    if (pollTimer !== undefined) {
        clearTimeout(pollTimer)
        pollTimer = undefined
    }

    pollTries = 0
}

function pollSchedule(matchCountBaseline: number): void {
    pollTimer = window.setTimeout(() => void pollCheck(matchCountBaseline), REFRESH_POLL_INTERVAL_MS)
}

async function pollCheck(matchCountBaseline: number): Promise<void> {
    let identity = parsed()

    if (!identity) return

    pollTries += 1

    try {
        let settings = await settingsGet()

        let fresh = await apiPlayer({
            name: identity[0],
            tag: identity[1],
            region: settings.region,
        })

        if (fresh.matches.length > matchCountBaseline) {
            lookup.profile = fresh
            lookup.notice = 'New matches are in.'

            pollStop()

            return
        }
    } catch {
        lookup.notice = ''
    }

    if (pollTries < REFRESH_POLL_TRIES_MAX) pollSchedule(matchCountBaseline)
}

async function search(): Promise<void> {
    let identity = parsed()

    if (!identity) {
        lookup.error = 'Enter a Riot ID as name#tag.'

        return
    }

    pollStop()

    loading.value = true
    lookup.error = ''
    lookup.notice = ''

    try {
        let settings = await settingsGet()

        lookup.profile = await apiPlayer({
            name: identity[0],
            tag: identity[1],
            region: settings.region,
        })

        recentAdd(`${identity[0]}#${identity[1]}`)
    } catch (raised) {
        lookup.error = String(raised)
        lookup.profile = null
    } finally {
        loading.value = false
    }
}

function searchRecent(entry: string): void {
    lookup.riotId = entry

    void search()
}

async function requestRefresh(): Promise<void> {
    let identity = parsed()

    if (!identity) return

    refreshing.value = true
    lookup.notice = ''

    try {
        let settings = await settingsGet()

        let result = await apiPlayerRefresh({
            name: identity[0],
            tag: identity[1],
            region: settings.region,
        })

        lookup.notice = result.queued
            ? 'Update queued. Watching for new matches…'
            : 'An update is already in progress.'

        pollStop()
        pollSchedule(lookup.profile?.matches.length ?? 0)
    } catch (raised) {
        lookup.error = String(raised)
    } finally {
        refreshing.value = false
    }
}

onUnmounted(pollStop)
</script>

<template>
    <section v-if="!lookup.profile && !loading && !lookup.error" class="mx-auto mt-20 max-w-md">
        <div class="rise-in flex flex-col items-center gap-5 text-center">
            <span class="flex size-14 items-center justify-center rounded-2xl bg-primary/12 ring-1 ring-primary/25 ring-inset">
                <Users class="size-6 text-primary" />
            </span>

            <div>
                <h1 class="text-2xl font-bold">Find a player</h1>
                <p class="mt-1.5 text-[13px] text-muted-foreground">
                    Look up match history by Riot ID.
                </p>
            </div>

            <form class="flex w-full gap-2" @submit.prevent="search">
                <Input
                    v-model="lookup.riotId"
                    class="h-10 flex-1 bg-white/[0.02]"
                    placeholder="Riot ID, e.g. Faker#KR1"
                    spellcheck="false"
                    autocomplete="off"
                />
                <Button class="h-10" type="submit" :disabled="loading">
                    <Search class="size-4" />
                    Search
                </Button>
            </form>

            <div v-if="lookup.recent.length > 0" class="flex flex-wrap justify-center gap-2">
                <span
                    v-for="entry in lookup.recent"
                    :key="entry"
                    class="flex items-center gap-1 rounded-full bg-white/[0.03] py-1 pr-1.5 pl-3 text-[13px] text-muted-foreground ring-1 ring-white/[0.06] ring-inset transition-colors hover:text-foreground"
                >
                    <button type="button" class="cursor-pointer" @click="searchRecent(entry)">
                        {{ entry }}
                    </button>

                    <button
                        type="button"
                        class="cursor-pointer rounded-full p-0.5 hover:bg-white/[0.06]"
                        :aria-label="`Remove ${entry}`"
                        @click="recentRemove(entry)"
                    >
                        <X class="size-3" />
                    </button>
                </span>
            </div>
        </div>
    </section>

    <section v-else class="mx-auto max-w-6xl">
        <PageHeading eyebrow="Player lookup" title="Players">
            <form class="flex gap-2" @submit.prevent="search">
                <Input
                    v-model="lookup.riotId"
                    class="w-64 bg-white/[0.02]"
                    placeholder="Riot ID, e.g. Faker#KR1"
                    spellcheck="false"
                    autocomplete="off"
                />
                <Button type="submit" :disabled="loading">
                    <Search class="size-4" />
                    Search
                </Button>
                <Button
                    v-if="lookup.profile"
                    type="button"
                    variant="secondary"
                    :disabled="refreshing"
                    @click="requestRefresh"
                >
                    <RefreshCw class="size-4" :class="{ 'animate-spin': refreshing }" />
                    {{ refreshing ? 'Queueing…' : 'Update' }}
                </Button>
            </form>
        </PageHeading>

        <StatusPane v-if="lookup.error" variant="error" :message="lookup.error" />
        <p v-if="lookup.notice" class="rise-in mb-4 text-[13px] text-win">{{ lookup.notice }}</p>
        <StatusPane v-if="loading" variant="loading" message="Searching the mist…" />

        <PlayerPanel v-if="lookup.profile && !loading" :profile="lookup.profile" />
    </section>
</template>
