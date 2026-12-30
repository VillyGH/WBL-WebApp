import type {Page} from "@playwright/test";
import {expect, test} from "./fixtures";
import {tr} from "./i18n";

const scrollTop = (page: Page) => page.locator(".cz-scroll").evaluate((node) => node.scrollTop);

test.describe("keyboard", () => {
    for (const key of ["PageDown", "ArrowDown", "Space"]) {
        test(`E2E-KEY-01 ${key} scrolls right after loading`, async ({page}) => {
            await page.goto("/");
            await expect(page.locator(".cz-scroll")).toBeFocused();
            await page.keyboard.press(key);
            await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
        });
    }
});
