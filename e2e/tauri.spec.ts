import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, expect, test, type Browser, type Page } from '@playwright/test'

const SPEC_DIR = path.dirname(fileURLToPath(import.meta.url))
const APPLICATION_PATH = path.resolve(SPEC_DIR, '../src-tauri/target/debug/senna.exe')
const CDP_PORT = 9223
const CDP_URL = `http://127.0.0.1:${CDP_PORT}`
const CDP_WAIT_MS_MAX = 30_000
const CDP_POLL_INTERVAL_MS = 250

async function cdpReady(): Promise<void> {
    let deadline = Date.now() + CDP_WAIT_MS_MAX
    let cause: unknown

    while (Date.now() < deadline) {
        try {
            let response = await fetch(`${CDP_URL}/json/version`)

            if (response.ok) return
        } catch (error) {
            // The WebView2 debug endpoint is not up yet; keep polling.
            cause = error
        }

        await new Promise((resolve) => setTimeout(resolve, CDP_POLL_INTERVAL_MS))
    }

    throw new Error(`WebView2 CDP endpoint did not come up on ${CDP_URL}`, { cause })
}

async function shellPage(browser: Browser): Promise<Page> {
    expect(browser.isConnected()).toBe(true)

    let context = browser.contexts()[0]

    if (!context) throw new Error('no browser context attached over CDP')

    let page = context.pages()[0] ?? (await context.waitForEvent('page'))

    return page
}

test.describe('tauri shell', () => {
    test.skip(
        !existsSync(APPLICATION_PATH),
        'debug binary missing; run: bun run tauri build --debug --no-bundle',
    )

    let application: ChildProcess
    let browser: Browser

    test.beforeAll(async () => {
        application = spawn(APPLICATION_PATH, [], {
            env: {
                ...process.env,
                WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CDP_PORT}`,
            },
        })

        await cdpReady()

        browser = await chromium.connectOverCDP(CDP_URL)
    })

    test.afterAll(async () => {
        await browser?.close()

        application?.kill()
    })

    test('boots the shell with the sidebar', async () => {
        let page = await shellPage(browser)

        await expect(page.getByRole('link', { name: 'Home' })).toBeVisible()
        await expect(page.getByRole('link', { name: 'About' })).toBeVisible()
    })

    test('reaches abyss through the rust http client', async () => {
        let page = await shellPage(browser)

        await page.getByRole('link', { name: 'About' }).click()

        await expect(page.getByText('players indexed')).toBeVisible({ timeout: 15_000 })
    })
})
