import type {Page} from "@playwright/test";
import {expect, MOTION_KEY, test} from "./fixtures";
import {tr} from "./i18n";

const UNMASKED_RENDERER = 0x9246;
const RENDERER = 0x1F01;

const motionButton = (page: Page) => page.getByRole("button", {name: tr("fr", "nav.motion")});

async function stubDevice(page: Page, cores: number, memory: number): Promise<void> {
    await page.addInitScript(([c, m, unmasked, plain]) => {
        Object.defineProperty(Navigator.prototype, "hardwareConcurrency", {configurable: true, get: () => c});
        Object.defineProperty(Navigator.prototype, "deviceMemory", {configurable: true, get: () => m});
        const original = WebGLRenderingContext.prototype.getParameter;
        WebGLRenderingContext.prototype.getParameter = function (this: WebGLRenderingContext, name: number) {
            return name === unmasked || name === plain ? "Test GPU" : original.call(this, name) as unknown;
        };
    }, [cores, memory, UNMASKED_RENDERER, RENDERER]);
}

test.describe("automatic motion", () => {
    test.use({motion: "auto"});

    test("E2E-MOTION-02 low-end hints switch to the lite mode", async ({page}) => {
        await stubDevice(page, 2, 2);
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).toHaveClass(/cz-lite/);
        await expect(root).toHaveClass(/cz-reduced/);
        await expect(motionButton(page)).toHaveAttribute("aria-pressed", "false");
        await expect(page.locator(".cz-menu")).toHaveCSS("backdrop-filter", "none");
    });

    test("E2E-MOTION-03 capable hints keep the animations", async ({page}) => {
        await stubDevice(page, 8, 8);
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(motionButton(page)).toHaveAttribute("aria-pressed", "true");
        await expect(root).not.toHaveClass(/cz-lite/);
        await expect(root).not.toHaveClass(/cz-reduced/);
    });

    test("E2E-MOTION-04 slow frames switch to the lite mode", async ({page}) => {
        test.setTimeout(90_000);
        await stubDevice(page, 8, 8);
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
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MOTION_KEY)).toBeNull();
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
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MOTION_KEY)).toBe("lite");
        await page.reload();
        await expect(root).toHaveClass(/cz-lite/);
        await motionButton(page).click();
        await expect(root).not.toHaveClass(/cz-reduced/);
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MOTION_KEY)).toBe("full");
    });
});
