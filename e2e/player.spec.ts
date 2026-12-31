import { expect, test } from '@playwright/test'

const RIOT_ID = process.env.SENNA_E2E_RIOT_ID ?? 'braycarlson#NA1'
const RIOT_ID_PLACEHOLDER = 'Riot ID, e.g. Faker#KR1'
const LOOKUP_TIMEOUT_MS = 30_000

test.describe('player lookup', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/player')
    })

    test('rejects a riot id without a tag', async ({ page }) => {
        await page.getByPlaceholder(RIOT_ID_PLACEHOLDER).fill('no-tag-here')
        await page.getByRole('button', { name: 'Search' }).click()

        await expect(page.getByText('Enter a Riot ID as name#tag.')).toBeVisible()
    })

    test('surfaces an unknown riot id as an error', async ({ page }) => {
        await page.getByPlaceholder(RIOT_ID_PLACEHOLDER).fill('senna-e2e-missing#ZZ99')
        await page.getByRole('button', { name: 'Search' }).click()

        await expect(page.getByText(/riot id not found/)).toBeVisible({
            timeout: LOOKUP_TIMEOUT_MS,
        })
    })

    test('finds a real player and queues an update', async ({ page }) => {
        await page.getByPlaceholder(RIOT_ID_PLACEHOLDER).fill(RIOT_ID)
        await page.getByRole('button', { name: 'Search' }).click()

        let played = page.getByText(/games recorded/)
        let empty = page.getByText('No games on record for this player yet', { exact: false })

        await expect(played.or(empty).first()).toBeVisible({ timeout: LOOKUP_TIMEOUT_MS })

        await page.getByRole('button', { name: 'Update' }).click()

        await expect(page.getByText(/Update queued|already in progress/)).toBeVisible({
            timeout: LOOKUP_TIMEOUT_MS,
        })
    })

    test('offers recent searches on the landing state', async ({ page }) => {
        await page.addInitScript(
            ([key, id]) => {
                localStorage.setItem(key, JSON.stringify([id, 'someone#XX']))
            },
            ['senna.recent-searches', RIOT_ID],
        )

        await page.goto('/player')

        await page.getByRole('button', { name: 'Remove someone#XX' }).click()

        await expect(page.getByRole('button', { name: 'someone#XX', exact: true })).toBeHidden()

        await page.getByRole('button', { name: RIOT_ID, exact: true }).click()

        let played = page.getByText(/games recorded/)
        let empty = page.getByText('No games on record for this player yet', { exact: false })

        await expect(played.or(empty).first()).toBeVisible({ timeout: LOOKUP_TIMEOUT_MS })
    })

    test('keeps the profile when returning from a match', async ({ page }) => {
        await page.getByPlaceholder(RIOT_ID_PLACEHOLDER).fill(RIOT_ID)
        await page.getByRole('button', { name: 'Search' }).click()

        await expect(page.getByText(/games recorded/)).toBeVisible({ timeout: LOOKUP_TIMEOUT_MS })

        let rows = page.locator('div.cursor-pointer')

        test.skip((await rows.count()) === 0, 'no stored matches to open')

        await rows.first().click()

        await expect(page).toHaveURL(/\/matches\//)

        await page.goBack()

        await expect(page.getByText(/games recorded/)).toBeVisible()
        await expect(page.getByPlaceholder(RIOT_ID_PLACEHOLDER)).toHaveValue(RIOT_ID)
    })
})
