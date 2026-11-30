import {defineConfig, devices} from "@playwright/test";

const ORIGIN = "http://127.0.0.1:4173";

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: 0,
    workers: 3,
    reporter: process.env.CI ? [["github"], ["html", {open: "never"}]] : [["list"]],
    use: {
        baseURL: ORIGIN,
        locale: "fr-CA",
        trace: "retain-on-failure",
    },
    projects: [{name: "chromium", use: {...devices["Desktop Chrome"]}}],
    webServer: {
        command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
        url: ORIGIN,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
});
