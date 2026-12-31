import { expect, test } from '@playwright/test'

const NAV_PAGES = [
    { label: 'Tier list', marker: 'ARAM standings' },
    { label: 'Players', marker: 'Find a player' },
    { label: 'Preferences', marker: 'Preferences' },
    { label: 'Event log', marker: 'Event log' },
    { label: 'Settings', marker: 'Settings' },
    { label: 'About', marker: 'About' },
] as const

test('boots into the home view with the sidebar', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible()

    await expect(
        page.getByText('The League client is not running', { exact: false }),
    ).toBeVisible()
})

test('navigates every sidebar page without crashing', async ({ page }) => {
    await page.goto('/')

    for (let item of NAV_PAGES) {
        await page.getByRole('link', { name: item.label }).click()

        await expect(page.getByText(item.marker, { exact: true }).first()).toBeVisible()
    }
})
