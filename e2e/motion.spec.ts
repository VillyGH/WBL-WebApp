import type {Page} from "@playwright/test";
import {expect, MOTION_KEY, stubDevice, test} from "./fixtures";
import {tr} from "./i18n";

const motionButton = (page: Page) => page.getByRole("button", {name: tr("fr", "nav.motion")});

const storedMotion = (page: Page) => page.evaluate((key) => window.localStorage.getItem(key), MOTION_KEY);

test.describe("automatic motion", () => {
    test.use({motion: "auto"});

    test("E2E-MOTION-02 low-end hints switch to the lite mode", async ({page}) => {
        await stubDevice(page, {cores: 2, memory: 2});
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).toHaveClass(/cz-lite/);
        await expect(root).toHaveClass(/cz-reduced/);
        await expect(motionButton(page)).toHaveAttribute("aria-pressed", "false");
        await expect(page.locator(".cz-menu")).toHaveCSS("backdrop-filter", "none");
    });

    test("E2E-MOTION-03 capable hints keep the animations", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8});
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(motionButton(page)).toHaveAttribute("aria-pressed", "true");
        await expect(root).not.toHaveClass(/cz-lite/);
        await expect(root).not.toHaveClass(/cz-reduced/);
    });

    test("E2E-MOTION-06 Save-Data switches to the lite mode", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8, saveData: true});
        await page.goto("/");
        await expect(page.locator(".cz-root")).toHaveClass(/cz-lite/);
    });

    test("E2E-MOTION-07 a software WebGL renderer switches to the lite mode", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8, renderer: "Google SwiftShader"});
        await page.goto("/");
        await expect(page.locator(".cz-root")).toHaveClass(/cz-lite/);
    });

    test("E2E-MOTION-10 the software WebGL probe is kept for the session", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8, renderer: "Google SwiftShader"});
        await page.goto("/");
        await expect(page.locator(".cz-root")).toHaveClass(/cz-lite/);
        expect(await page.evaluate(() => window.sessionStorage.getItem("wbl-soft-gl"))).toBe("1");
        await page.evaluate(() => window.sessionStorage.setItem("wbl-soft-gl", "0"));
        await page.reload();
        await expect(page.locator(".cz-root")).not.toHaveClass(/cz-lite/);
    });

    test("E2E-MOTION-11 the probe still runs without session storage", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8, renderer: "Google SwiftShader"});
        await page.addInitScript(() => {
            Object.defineProperty(window, "sessionStorage", {
                configurable: true,
                get: () => {
                    throw new DOMException("blocked", "SecurityError");
                },
            });
        });
        await page.goto("/");
        await expect(page.locator(".cz-root")).toHaveClass(/cz-lite/);
    });

    test("E2E-MOTION-04 slow frames switch to the lite mode", async ({page}) => {
        test.setTimeout(90_000);
        await stubDevice(page, {cores: 8, memory: 8});
        await page.addInitScript(() => {
            const raf = window.requestAnimationFrame.bind(window);
            window.requestAnimationFrame = (callback) => raf((time) => {
                const end = performance.now() + 45;
                while (performance.now() < end) {
                    continue;
                }
                callback(time);
            });
        });
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).not.toHaveClass(/cz-lite/);
        await expect(root).toHaveClass(/cz-lite/, {timeout: 75_000});
        expect(await storedMotion(page)).toBeNull();
    });

    test("E2E-MOTION-08 the toggle works without storage", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8});
        await page.addInitScript(() => {
            Object.defineProperty(window, "localStorage", {
                configurable: true,
                get: () => {
                    throw new DOMException("blocked", "SecurityError");
                },
            });
        });
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).not.toHaveClass(/cz-lite/);
        await motionButton(page).click();
        await expect(root).toHaveClass(/cz-lite/);
        await motionButton(page).click();
        await expect(root).not.toHaveClass(/cz-reduced/);
    });
});

test.describe("system reduced motion", () => {
    test.use({motion: "auto", reducedMotion: "reduce"});

    test("E2E-MOTION-09 the toggle forces the animations over the system preference", async ({page}) => {
        await stubDevice(page, {cores: 8, memory: 8});
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).toHaveClass(/cz-reduced/);
        await expect(motionButton(page)).toHaveAttribute("aria-pressed", "false");
        await motionButton(page).click();
        await expect(root).not.toHaveClass(/cz-reduced/);
        expect(await storedMotion(page)).toBe("full");
    });
});

test.describe("chosen motion", () => {
    test("E2E-MOTION-05 the toggle switches and remembers the mode", async ({page}) => {
        await page.goto("/");
        const root = page.locator(".cz-root");
        const button = motionButton(page);
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await button.click();
        await expect(root).toHaveClass(/cz-lite/);
        await expect(button).toHaveAttribute("aria-pressed", "false");
        expect(await storedMotion(page)).toBe("lite");
        await page.reload();
        await expect(root).toHaveClass(/cz-lite/);
        await motionButton(page).click();
        await expect(root).not.toHaveClass(/cz-reduced/);
        expect(await storedMotion(page)).toBe("full");
    });
});
