import { invoke as invokeTauri } from '@tauri-apps/api/core'

import { assert } from './assert'

export interface RunePage {
    primary_style: number
    sub_style: number
    perks: number[]
}

export interface ItemBlock {
    name: string
    items: number[]
}

export interface Loadout {
    skin_id?: number | null
    spells?: [number, number] | null
    runes?: RunePage | null
    items?: ItemBlock[] | null
}

export interface Settings {
    base_url: string
    token: string
    region: string
    auto_accept: boolean
    auto_runes: boolean
    auto_spells: boolean
    auto_items: boolean
    default_spells: [number, number] | null
    mode_spells: Record<string, [number, number]>
    random_skin: boolean
    loadouts: Record<number, Loadout>
    mode_loadouts: Record<string, Record<number, Loadout>>
}

export interface QueueEntry {
    queue_id: number
    game_mode: string
    mutators: string
    games: number
    first_seen: number
    last_seen: number
}

export interface ChampionRow {
    champion_id: number
    champion_name: string
    team_position: string
    games: number
    wins: number
    win_rate: number
    kda: number
    pick_rate: number
    kills_average: number
    deaths_average: number
    assists_average: number
    damage_average: number
    gold_average: number
}

export interface BuildItem {
    id: number
    name: string | null
}

export interface BuildEntry {
    id: number
    name: string | null
    games: number
    wins: number
    win_rate: number
}

export interface ItemSetEntry {
    items: BuildItem[]
    games: number
    wins: number
    win_rate: number
}

export interface SpellPairEntry {
    spell_a: number
    spell_a_name: string | null
    spell_b: number
    spell_b_name: string | null
    games: number
    wins: number
    win_rate: number
}

export interface RuneStyleEntry {
    primary_style: number
    primary_name: string | null
    sub_style: number
    sub_name: string | null
    games: number
    wins: number
    win_rate: number
}

export interface RunePageEntry {
    primary_style: number
    sub_style: number
    primary: BuildItem[]
    sub: BuildItem[]
    shards: BuildItem[]
    games: number
    wins: number
    win_rate: number
}

export interface SkillOrderEntry {
    skill_max_order: string
    games: number
    wins: number
    win_rate: number
}

export interface SkillSequenceEntry {
    sequence: string
    games: number
    wins: number
    win_rate: number
}

export interface ChampionBuild {
    champion_id: number
    champion_name: string | null
    patch: string
    queue_id: number
    starting_items: ItemSetEntry[]
    core_builds: ItemSetEntry[]
    boots: BuildEntry[]
    items: BuildEntry[]
    keystones: BuildEntry[]
    summoner_spells: SpellPairEntry[]
    rune_styles: RuneStyleEntry[]
    rune_pages: RunePageEntry[]
    skill_orders: SkillOrderEntry[]
    skill_sequences: SkillSequenceEntry[]
}

export interface PairRow {
    champion_id: number
    champion_name: string | null
    games: number
    wins: number
    win_rate: number
}

export interface PlayerChampionRow {
    champion_id: number
    champion_name: string
    games: number
    wins: number
    win_rate: number
    kda: number
}

export interface PlayerMatch {
    match_id: string
    patch: string
    queue_id: number
    champion_id: number
    champion_name: string
    win: boolean
    kills: number
    deaths: number
    assists: number
    game_creation: number
}

export interface PlayerProfile {
    puuid: string
    champions: PlayerChampionRow[]
    matches: PlayerMatch[]
}

export interface MatchParticipant {
    puuid: string
    champion_id: number
    champion_name: string
    team_id: number
    tier: string
    win: boolean
    kills: number
    deaths: number
    assists: number
    champion_level: number
    gold_earned: number
    damage_to_champions: number
    item0: number
    item1: number
    item2: number
    item3: number
    item4: number
    item5: number
    item6: number
    summoner1_id: number
    summoner2_id: number
    perk_keystone: number
    perk_primary_style: number
    perk_sub_style: number
}

export interface MatchDetail {
    match_id: string
    patch: string
    queue_id: number
    game_mode: string
    game_creation: number
    game_duration: number
    participants: MatchParticipant[]
}

export interface CrawlCounts {
    accounts_pending: number
    accounts_done: number
    matches_stored: number
    participants_stored: number
}

export interface ServiceStatistics {
    counts: CrawlCounts
    patches: string[]
}

export interface RefreshResponse {
    puuid: string
    queued: boolean
}

export interface CurrentSummoner {
    gameName: string
    tagLine: string
}

export interface LobbyPlayer {
    puuid: string
    name: string
    champion_id: number
    team: number
    self: boolean
}

export interface LiveSelection {
    in_select: boolean
    champion_id: number
    skin_id: number
    spell_d: number
    spell_f: number
    bench_enabled: boolean
    bench: number[]
    rerolls: number
    game_mode: string
}

export interface LcuEvent {
    ts: number
    kind: 'phase' | 'assign' | 'champion' | 'hover' | 'trade' | 'spells' | 'apply'
    note?: string
    player?: string
    self?: boolean
    other?: string
    champion_id?: number
    other_champion_id?: number
    spells?: [number, number]
    runes?: boolean
    items?: boolean
    skin?: boolean
}

export interface RunePageInfo {
    id: number
    name: string
}

export interface PlayerIdentity {
    name: string
    tag: string
    region: string
}

type Command =
    | 'api_build'
    | 'api_champions'
    | 'api_match'
    | 'api_matchups'
    | 'api_patches'
    | 'api_player'
    | 'api_player_champions'
    | 'api_player_refresh'
    | 'api_queues'
    | 'api_statistics'
    | 'api_synergies'
    | 'api_tier'
    | 'lcu_apply_statistics_runes'
    | 'lcu_bench_swap'
    | 'lcu_current_champion'
    | 'lcu_current_page'
    | 'lcu_current_summoner'
    | 'lcu_events'
    | 'lcu_lobby'
    | 'lcu_owned_skins'
    | 'lcu_pickable_skins'
    | 'lcu_reroll'
    | 'lcu_selection'
    | 'lcu_set_skin'
    | 'lcu_set_spells'
    | 'lcu_status'
    | 'settings_get'
    | 'settings_set'

type CommandArguments = Record<string, unknown>

const BROWSER_BASE_URL = 'http://127.0.0.1:8080'

function createBrowserSettings(): Settings {
    return {
        base_url: BROWSER_BASE_URL,
        token: '',
        region: 'NA1',
        auto_accept: true,
        auto_runes: true,
        auto_spells: true,
        auto_items: true,
        default_spells: [4, 6],
        mode_spells: {},
        random_skin: false,
        loadouts: {},
        mode_loadouts: {},
    }
}

const BROWSER_SETTINGS = createBrowserSettings()

function browserQuery(pairs: Record<string, unknown>): string {
    assert(Object.keys(pairs).length > 0, 'the query has no parameters')

    let params = new URLSearchParams()

    for (let [name, value] of Object.entries(pairs)) {
        if (value == null) continue

        params.set(name, String(value))
    }

    let raw = params.toString()

    return raw ? `?${raw}` : ''
}

async function browserFetch<T>(path: string, method: 'GET' | 'POST' = 'GET'): Promise<T> {
    assert(path.startsWith('/'), 'the request path does not start with a slash')

    let response = await fetch(`${BROWSER_BASE_URL}${path}`, { method })

    if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`)

    return response.json()
}

function browserAnswer<T>(command: Command): T {
    switch (command) {
        case 'settings_get':
            return BROWSER_SETTINGS as T
        case 'settings_set':
            return undefined as T
        case 'lcu_status':
            return 'disconnected' as T
        case 'lcu_current_champion':
            return 0 as T
        case 'lcu_lobby':
            return [] as T
        case 'lcu_selection':
            return {
                in_select: false,
                champion_id: 0,
                skin_id: 0,
                spell_d: 0,
                spell_f: 0,
                bench_enabled: false,
                bench: [],
                rerolls: 0,
                game_mode: '',
            } as T
        case 'lcu_events':
            return [] as T
        default:
            throw new Error(`${command} is not available in the browser`)
    }
}

async function invokeBrowser<T>(command: Command, args: CommandArguments = {}): Promise<T> {
    assert(
        Object.keys(args).every((name) => !name.includes('_')),
        'a command argument is not in camel case',
    )

    let filter = (args.filter ?? args) as CommandArguments
    let championPath = `/champions/${String(filter.championId)}`
    let playerPath = `/players/by-riot-id/${String(args.name)}/${String(args.tag)}`

    let filterQuery = browserQuery({
        patch: filter.patch,
        queue: filter.queue,
        role: filter.role,
        tier: filter.tier,
        region: filter.region,
        games_min: filter.gamesMin,
    })

    switch (command) {
        case 'api_player_champions':
            return browserFetch(
                `/players/${String(args.puuid)}/champions${browserQuery({ limit: args.limit })}`,
            )
        case 'api_match':
            return browserFetch(`/matches/${String(args.matchId)}`)
        case 'api_patches':
            return browserFetch('/patches')
        case 'api_queues':
            return browserFetch('/queues')
        case 'api_statistics':
            return browserFetch('/statistics')
        case 'api_champions':
            return browserFetch(`/champions${filterQuery}`)
        case 'api_tier':
            return browserFetch(`/tier${filterQuery}`)
        case 'api_build':
            return browserFetch(`${championPath}/build${filterQuery}`)
        case 'api_matchups':
            return browserFetch(`${championPath}/matchups${filterQuery}`)
        case 'api_synergies':
            return browserFetch(`${championPath}/synergies${filterQuery}`)
        case 'api_player':
            return browserFetch(
                `${playerPath}${browserQuery({ region: args.region, limit: args.limit })}`,
            )
        case 'api_player_refresh':
            return browserFetch(
                `${playerPath}/refresh${browserQuery({ region: args.region })}`,
                'POST',
            )
        default:
            return browserAnswer(command)
    }
}

const invoke: <T>(command: Command, args?: CommandArguments) => Promise<T> =
    '__TAURI_INTERNALS__' in window ? invokeTauri : invokeBrowser

const CACHE_ENTRIES_MAX = 128

function createCache(): <T>(key: string, factory: () => Promise<T>) => Promise<T> {
    let cache = new Map<string, Promise<unknown>>()

    function cached<T>(key: string, factory: () => Promise<T>): Promise<T> {
        assert(key.length > 0, 'the cache key is empty')

        let existing = cache.get(key)

        if (existing) return existing as Promise<T>

        if (cache.size >= CACHE_ENTRIES_MAX) {
            let oldest = cache.keys().next().value

            if (oldest !== undefined) cache.delete(oldest)
        }

        let promise = factory().catch((error) => {
            cache.delete(key)

            throw error
        })

        cache.set(key, promise)

        return promise
    }

    return cached
}

const cached = createCache()

export function settingsGet(): Promise<Settings> {
    return invoke('settings_get')
}

export function settingsSet(settings: Settings): Promise<void> {
    assert(!('NaN' in settings.loadouts), 'a loadout has no champion id')

    if (!settings.base_url.trim()) throw new Error('base url must not be empty')

    return invoke('settings_set', { settings })
}

export function apiPatches(): Promise<string[]> {
    return cached('patches', () => invoke('api_patches'))
}

export function apiQueues(): Promise<QueueEntry[]> {
    return cached('queues', () => invoke('api_queues'))
}

export function apiStatistics(): Promise<ServiceStatistics> {
    return invoke('api_statistics')
}

export function apiChampions(
    patch?: string,
    queue?: number,
    role?: string,
    tier?: string,
    region?: string,
): Promise<ChampionRow[]> {
    assert(patch !== '', 'the patch is empty')
    assert(queue === undefined || queue >= 0, 'the queue id is negative')
    assert(role !== '', 'the role is empty')
    assert(tier !== '', 'the tier is empty')
    assert(region !== '', 'the region is empty')

    return cached(`champions:${patch}:${queue}:${role}:${tier}:${region}`, () =>
        invoke('api_champions', { patch, queue, role, tier, region }),
    )
}

export function apiTier(
    patch?: string,
    queue?: number,
    role?: string,
    gamesMin?: number,
    tier?: string,
    region?: string,
): Promise<ChampionRow[]> {
    assert(patch !== '', 'the patch is empty')
    assert(queue === undefined || queue >= 0, 'the queue id is negative')
    assert(role !== '', 'the role is empty')
    assert(gamesMin === undefined || gamesMin >= 0, 'the minimum game count is negative')
    assert(tier !== '', 'the tier is empty')
    assert(region !== '', 'the region is empty')

    return cached(`tier:${patch}:${queue}:${role}:${gamesMin}:${tier}:${region}`, () =>
        invoke('api_tier', { patch, queue, role, gamesMin, tier, region }),
    )
}

export function apiBuild(
    championId: number,
    patch?: string,
    queue?: number,
    role?: string,
    tier?: string,
): Promise<ChampionBuild> {
    assert(!Number.isNaN(championId), 'the champion id is not a number')
    assert(patch !== '', 'the patch is empty')
    assert(queue === undefined || queue >= 0, 'the queue id is negative')
    assert(role !== '', 'the role is empty')
    assert(tier !== '', 'the tier is empty')

    return cached(`build:${championId}:${patch}:${queue}:${role}:${tier}`, () =>
        invoke('api_build', { filter: { championId, patch, queue, role, tier } }),
    )
}

export function apiMatchups(
    championId: number,
    patch?: string,
    queue?: number,
    gamesMin?: number,
    role?: string,
    tier?: string,
): Promise<PairRow[]> {
    assert(!Number.isNaN(championId), 'the champion id is not a number')
    assert(patch !== '', 'the patch is empty')
    assert(queue === undefined || queue >= 0, 'the queue id is negative')
    assert(gamesMin === undefined || gamesMin >= 0, 'the minimum game count is negative')
    assert(role !== '', 'the role is empty')
    assert(tier !== '', 'the tier is empty')

    return cached(`matchups:${championId}:${patch}:${queue}:${gamesMin}:${role}:${tier}`, () =>
        invoke('api_matchups', { filter: { championId, patch, queue, gamesMin, role, tier } }),
    )
}

export function apiSynergies(
    championId: number,
    patch?: string,
    queue?: number,
    gamesMin?: number,
    role?: string,
    tier?: string,
): Promise<PairRow[]> {
    assert(!Number.isNaN(championId), 'the champion id is not a number')
    assert(patch !== '', 'the patch is empty')
    assert(queue === undefined || queue >= 0, 'the queue id is negative')
    assert(gamesMin === undefined || gamesMin >= 0, 'the minimum game count is negative')
    assert(role !== '', 'the role is empty')
    assert(tier !== '', 'the tier is empty')

    return cached(`synergies:${championId}:${patch}:${queue}:${gamesMin}:${role}:${tier}`, () =>
        invoke('api_synergies', { filter: { championId, patch, queue, gamesMin, role, tier } }),
    )
}

export function apiPlayer(identity: PlayerIdentity, limit?: number): Promise<PlayerProfile> {
    assert(identity.name.length > 0, 'the player name is empty')
    assert(identity.tag.length > 0, 'the player tag is empty')
    assert(limit === undefined || limit > 0, 'the match limit is not positive')

    return invoke('api_player', { ...identity, limit })
}

export function apiPlayerChampions(puuid: string, limit?: number): Promise<PlayerChampionRow[]> {
    assert(puuid.length > 0, 'the player id is empty')
    assert(limit === undefined || limit > 0, 'the champion limit is not positive')

    return cached(`playerchamps:${puuid}:${limit}`, () =>
        invoke('api_player_champions', { puuid, limit }),
    )
}

export function apiMatch(matchId: string): Promise<MatchDetail> {
    assert(matchId.length > 0, 'the match id is empty')

    return cached(`match:${matchId}`, () => invoke('api_match', { matchId }))
}

export function apiPlayerRefresh(identity: PlayerIdentity): Promise<RefreshResponse> {
    assert(identity.name.length > 0, 'the player name is empty')
    assert(identity.tag.length > 0, 'the player tag is empty')

    return invoke('api_player_refresh', { ...identity })
}

export function lcuStatus(): Promise<string> {
    return invoke('lcu_status')
}

export function lcuCurrentChampion(): Promise<number> {
    return invoke('lcu_current_champion')
}

export function lcuLobby(): Promise<LobbyPlayer[]> {
    return invoke('lcu_lobby')
}

export function lcuSelection(): Promise<LiveSelection> {
    return invoke('lcu_selection')
}

export function lcuEvents(): Promise<LcuEvent[]> {
    return invoke('lcu_events')
}

export function lcuCurrentPage(): Promise<RunePageInfo> {
    return invoke('lcu_current_page')
}

export function lcuPickableSkins(): Promise<number[]> {
    return invoke('lcu_pickable_skins')
}

export function lcuSetSpells(spellD: number, spellF: number): Promise<void> {
    assert(!Number.isNaN(spellD), 'the spell in slot D is not a number')
    assert(!Number.isNaN(spellF), 'the spell in slot F is not a number')

    let isDistinctPair = spellD > 0 && spellF > 0 && spellD !== spellF

    if (!isDistinctPair) throw new Error('two distinct spells are required')

    return invoke('lcu_set_spells', { spellD, spellF })
}

export function lcuSetSkin(skinId: number): Promise<void> {
    assert(!Number.isNaN(skinId), 'the skin id is not a number')

    if (skinId <= 0) throw new Error('skin id must be positive')

    return invoke('lcu_set_skin', { skinId })
}

export function lcuBenchSwap(championId: number): Promise<void> {
    assert(!Number.isNaN(championId), 'the champion id is not a number')

    if (championId <= 0) throw new Error('champion id must be positive')

    return invoke('lcu_bench_swap', { championId })
}

export function lcuReroll(): Promise<void> {
    return invoke('lcu_reroll')
}

export function lcuApplyStatisticsRunes(championId: number): Promise<boolean> {
    assert(!Number.isNaN(championId), 'the champion id is not a number')

    if (championId <= 0) throw new Error('champion id must be positive')

    return invoke('lcu_apply_statistics_runes', { championId })
}

export function lcuCurrentSummoner(): Promise<CurrentSummoner> {
    return invoke('lcu_current_summoner')
}

export function lcuOwnedSkins(championId: number): Promise<number[]> {
    assert(championId > 0, 'the champion id is not positive')

    return invoke('lcu_owned_skins', { championId })
}
