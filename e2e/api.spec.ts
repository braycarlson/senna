import { expect, test } from '@playwright/test'

const ABYSS_BASE_URL = 'http://127.0.0.1:8080'
const QUEUE_ARAM = 450

test.describe('abyss api contract', () => {
    test('health responds ok', async ({ request }) => {
        let response = await request.get(`${ABYSS_BASE_URL}/health`)

        expect(response.status()).toBe(200)
    })

    test('patches returns a list', async ({ request }) => {
        let response = await request.get(`${ABYSS_BASE_URL}/patches`)

        expect(response.status()).toBe(200)

        let body = await response.json()

        expect(Array.isArray(body)).toBe(true)
    })

    test('statistics exposes crawl counts', async ({ request }) => {
        let response = await request.get(`${ABYSS_BASE_URL}/statistics`)

        expect(response.status()).toBe(200)

        let body = await response.json()

        expect(body.counts).toBeDefined()
        expect(typeof body.counts.matches_stored).toBe('number')
        expect(typeof body.counts.accounts_pending).toBe('number')
    })

    test('champion statistics answer for the newest patch', async ({ request }) => {
        let patches: string[] = await (await request.get(`${ABYSS_BASE_URL}/patches`)).json()

        test.skip(patches.length === 0, 'no patches collected yet')

        let response = await request.get(
            `${ABYSS_BASE_URL}/champions?patch=${patches[0]}&queue=${QUEUE_ARAM}`,
        )

        expect(response.status()).toBe(200)

        let body = await response.json()

        expect(Array.isArray(body)).toBe(true)
    })

    test('queues lists the collected queue catalog', async ({ request }) => {
        let response = await request.get(`${ABYSS_BASE_URL}/queues`)

        expect(response.status()).toBe(200)

        let body = await response.json()

        expect(Array.isArray(body)).toBe(true)
    })

    test('tier rejects an unknown role', async ({ request }) => {
        let response = await request.get(`${ABYSS_BASE_URL}/tier?role=MIDLANE`)

        expect(response.status()).toBe(400)
    })

    test('non-refresh mutations are locked without a bearer token', async ({ request }) => {
        let response = await request.post(`${ABYSS_BASE_URL}/patches`)

        expect([401, 403]).toContain(response.status())
    })

    test('player refresh stays public but validates input', async ({ request }) => {
        let response = await request.post(
            `${ABYSS_BASE_URL}/players/by-riot-id/senna-e2e-missing/ZZ99/refresh?region=NA1`,
        )

        expect(response.status()).toBe(400)
    })
})
