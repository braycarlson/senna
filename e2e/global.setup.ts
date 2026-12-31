const ABYSS_BASE_URL = 'http://127.0.0.1:8080'

async function globalSetup(): Promise<void> {
    let response: Response

    try {
        response = await fetch(`${ABYSS_BASE_URL}/health`)
    } catch {
        let instruction = 'start it with "just run" in the abyss repo'

        throw new Error(`abyss-serve is not reachable at ${ABYSS_BASE_URL}; ${instruction}`)
    }

    if (!response.ok) throw new Error(`abyss-serve health returned ${response.status}`)
}

export default globalSetup
