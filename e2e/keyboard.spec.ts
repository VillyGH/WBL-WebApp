import type {Page} from "@playwright/test";
import {expect, mainNav, navLink, test} from "./fixtures";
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

    test("E2E-KEY-02 focus moves to the title of the new page", async ({page}) => {
        await page.goto("/");
        await navLink(page, "contact").focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", {level: 1, name: tr("fr", "contact.title")})).toBeFocused();
        await navLink(page, "projets").click();
        await expect(page.getByRole("heading", {level: 1, name: tr("fr", "projects.title")})).toBeFocused();
        await page.keyboard.press("PageDown");
        await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
        await expect(mainNav(page)).toBeVisible();
    });
});
