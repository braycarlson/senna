import { defineConfig, devices } from '@playwright/test'

const DEV_SERVER_URL = 'http://localhost:1420'
const EXPECT_TIMEOUT_MS = 10_000
const TEST_TIMEOUT_MS = 45_000
const WEB_SERVER_TIMEOUT_MS = 120_000

export default defineConfig({
    testDir: './e2e',
    timeout: TEST_TIMEOUT_MS,

    expect: {
        timeout: EXPECT_TIMEOUT_MS,
    },

    // The suite shares one abyss stack and one Riot dev key; parallel workers
    // would race the per-IP rate limits and each other's refresh requests.
    fullyParallel: false,
    workers: 1,

    forbidOnly: !!process.env.CI,
    reporter: [['list']],

    globalSetup: './e2e/global.setup.ts',

    use: {
        baseURL: DEV_SERVER_URL,
        trace: 'retain-on-failure',
    },

    projects: [
        {
            name: 'browser',
            testIgnore: /tauri\.spec\.ts/,

            use: {
                ...devices['Desktop Chrome'],
            },
        },
        {
            name: 'tauri',
            testMatch: /tauri\.spec\.ts/,
        },
    ],

    webServer: {
        command: 'bun run dev',
        url: DEV_SERVER_URL,
        reuseExistingServer: true,
        timeout: WEB_SERVER_TIMEOUT_MS,
    },
})
