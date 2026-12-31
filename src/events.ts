import { listen, type Event, type UnlistenFn } from '@tauri-apps/api/event'

type LcuEventName =
    | 'lcu-accepted'
    | 'lcu-applied'
    | 'lcu-champion'
    | 'lcu-error'
    | 'lcu-event'
    | 'lcu-lobby'
    | 'lcu-runepage'
    | 'lcu-selection'
    | 'lcu-status'

const TAURI_AVAILABLE = '__TAURI_INTERNALS__' in window

function unlistenNothing(): void {}

export async function eventListen<T>(
    name: LcuEventName,
    handler: (event: Event<T>) => void,
): Promise<UnlistenFn> {
    if (!TAURI_AVAILABLE) return unlistenNothing

    return listen(name, handler)
}
