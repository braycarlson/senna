export const QUEUE_LABELS: Record<number, string> = {
    400: 'Normal Draft',
    420: 'Ranked Solo/Duo',
    430: 'Normal Blind',
    440: 'Ranked Flex',
    450: 'ARAM',
    490: 'Quickplay',
    700: 'Clash',
    900: 'ARURF',
    1020: 'One for All',
    1300: 'Nexus Blitz',
    1400: 'Ultimate Spellbook',
    1700: 'Arena',
    1900: 'URF',
}

const ROLE_QUEUES = [400, 420, 430, 440, 490, 700]

export const ROLES = [
    { id: '', label: 'All roles' },
    { id: 'TOP', label: 'Top' },
    { id: 'JUNGLE', label: 'Jungle' },
    { id: 'MIDDLE', label: 'Mid' },
    { id: 'BOTTOM', label: 'Bot' },
    { id: 'UTILITY', label: 'Support' },
] as const

export function queueLabel(queueId: number, gameMode?: string): string {
    let known = QUEUE_LABELS[queueId]

    if (known) return known

    return gameMode ? `${gameMode} (${queueId})` : `Queue ${queueId}`
}

export function queueHasRoles(queueId: number): boolean {
    return ROLE_QUEUES.includes(queueId)
}
