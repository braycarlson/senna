import { listen, type EventCallback, type UnlistenFn } from '@tauri-apps/api/event'

const TAURI_AVAILABLE = '__TAURI_INTERNALS__' in window

export async function eventListen<T>(
    name: string,
    handler: EventCallback<T>,
): Promise<UnlistenFn> {
    if (!TAURI_AVAILABLE) return () => {}

    return listen(name, handler)
}
