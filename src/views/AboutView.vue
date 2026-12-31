<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { Card } from '@/components/ui/card'
import { apiStatistics, type ServiceStatistics } from '../api'
import PageHeading from '../components/PageHeading.vue'
import StatisticTile from '../components/StatisticTile.vue'

const VERSION = '0.1.0'

let statistics = ref<ServiceStatistics | null>(null)
let statisticsFailed = ref(false)

onMounted(async () => {
    try {
        statistics.value = await apiStatistics()
    } catch {
        statisticsFailed.value = true
    }
})
</script>

<template>
    <section class="mx-auto max-w-2xl">
        <PageHeading eyebrow="senna" title="About" />

        <div class="rise-in flex flex-col gap-4">
            <Card class="block rounded-xl p-5">
                <h2 class="mb-3 font-display text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    The app
                </h2>

                <p class="text-[13px] leading-relaxed text-muted-foreground">
                    senna is a League of Legends companion. It ranks champions by real match
                    results across every queue, shows builds, runes, and matchups per champion,
                    and applies your runes, summoner spells, and skins automatically in champ
                    select.
                </p>

                <p class="mt-3 text-[13px] text-muted-foreground">
                    Version <span class="stat-mono text-foreground">{{ VERSION }}</span>
                </p>
            </Card>

            <Card class="block rounded-xl p-5">
                <h2 class="mb-3 font-display text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    The data
                </h2>

                <p v-if="statisticsFailed" class="text-[13px] text-muted-foreground">
                    Service statistics are unavailable. The statistics service could not be reached at the
                    configured base URL.
                </p>

                <template v-else-if="statistics">
                    <p class="mb-4 text-[13px] leading-relaxed text-muted-foreground">
                        Statistics are built from matches gathered continuously from the Riot API.
                        Numbers below cover everything on record so far.
                    </p>

                    <div class="grid grid-cols-2 gap-4">
                        <StatisticTile label="matches" :value="statistics.counts.matches_stored.toLocaleString()" />
                        <StatisticTile label="player records" :value="statistics.counts.participants_stored.toLocaleString()" />
                        <StatisticTile label="players indexed" :value="statistics.counts.accounts_done.toLocaleString()" />
                        <StatisticTile label="players queued" :value="statistics.counts.accounts_pending.toLocaleString()" />
                    </div>
                </template>
            </Card>

            <Card class="block rounded-xl p-5">
                <h2 class="mb-3 font-display text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Legal
                </h2>

                <p class="text-[13px] leading-relaxed text-muted-foreground">
                    senna is not endorsed by Riot Games and does not reflect the views or
                    opinions of Riot Games or anyone officially involved in producing or
                    managing Riot Games properties. Riot Games and all associated properties
                    are trademarks or registered trademarks of Riot Games, Inc.
                </p>
            </Card>
        </div>
    </section>
</template>
