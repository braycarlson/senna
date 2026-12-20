import { expect, test } from '@playwright/test'

test.describe('about page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/about')
    })

    test('shows the required riot disclaimer', async ({ page }) => {
        await expect(page.getByText(/not endorsed by Riot Games/)).toBeVisible()

        await expect(
            page.getByText(/trademarks or registered trademarks of Riot Games/),
        ).toBeVisible()
    })

    test('shows live service statistics from abyss', async ({ page }) => {
        await expect(page.getByText('players indexed')).toBeVisible()
        await expect(page.getByText('player records')).toBeVisible()
    })
})
