import { reactive, watch } from 'vue'

import { apiPatches, apiQueues, type QueueEntry } from './api'

export const QUEUE_ARAM = 450

interface ContextState {
    patch: string
    patches: string[]
    patchesFailed: boolean
    patchesLoaded: boolean
    patchesLoading: boolean
    queue: number
    queues: QueueEntry[]
}

export const context = reactive<ContextState>({
    patch: '',
    patches: [],
    patchesFailed: false,
    patchesLoaded: false,
    patchesLoading: false,
    queue: QUEUE_ARAM,
    queues: [],
})

const CONTEXT_RETRY_MS = 5000

export async function contextInit(): Promise<void> {
    if (context.patchesLoading) return

    context.patchesLoading = true
    context.patchesFailed = false
    context.patchesLoaded = false

    try {
        let [patches, queues] = await Promise.all([
            apiPatches(),
            apiQueues().catch((error): QueueEntry[] => {
                console.error('queue list load failed', error)

                return []
            }),
        ])

        context.patches = patches
        context.queues = queues
        context.patchesLoaded = true

        if (!context.patch) context.patch = patches[0] ?? ''
    } catch (error) {
        console.error('patch list load failed', error)

        context.patchesFailed = true
    } finally {
        context.patchesLoading = false
    }
}

watch(
    () => context.patchesFailed,
    (isFailed, _wasFailed, onCleanup) => {
        if (!isFailed) return

        let timer = window.setTimeout(() => void contextInit(), CONTEXT_RETRY_MS)

        onCleanup(() => window.clearTimeout(timer))
    },
    { flush: 'sync' },
)
