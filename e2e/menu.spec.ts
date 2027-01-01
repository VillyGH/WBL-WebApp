import type {Page} from "@playwright/test";
import {expect, test} from "./fixtures";
import {tr} from "./i18n";

const burger = (page: Page) => page.getByRole("button", {name: tr("fr", "nav.menu")});

test.describe("burger menu", () => {
    test.use({viewport: {width: 375, height: 812}});

    test.beforeEach(async ({page}) => {
        await page.goto("/projets");
    });

    test("E2E-MENU-01 keyboard focus stays in the menu and header", async ({page}) => {
        await burger(page).focus();
        await page.keyboard.press("Enter");
        await expect(page.locator(".cz-menu a").first()).toBeFocused();
        await expect(page.locator(".cz-scroll")).toHaveAttribute("inert");
        await page.keyboard.press("Shift+Tab");
        expect(await page.evaluate(() => Boolean(document.activeElement?.closest(".cz-scroll")))).toBe(false);
        await page.locator(".cz-menu a").first().focus();
        for (let index = 0; index < 11; index += 1) {
            await page.keyboard.press("Tab");
            expect(await page.evaluate(() => Boolean(document.activeElement?.closest(".cz-menu, .cz-nav")))).toBe(true);
        }
        await page.keyboard.press("Escape");
        await expect(burger(page)).toHaveAttribute("aria-expanded", "false");
        await expect(burger(page)).toBeFocused();
        await expect(page.locator(".cz-scroll")).not.toHaveAttribute("inert");
    });

    test("E2E-MENU-02 the link to the current page closes the menu", async ({page}) => {
        await burger(page).click();
        await page.locator(".cz-menu").getByRole("link", {name: tr("fr", "pages.projets"), exact: true}).click();
        await expect(burger(page)).toHaveAttribute("aria-expanded", "false");
    });

    test("E2E-MENU-03 widening the window closes the menu", async ({page}) => {
        await burger(page).click();
        await expect(burger(page)).toHaveAttribute("aria-expanded", "true");
        await page.setViewportSize({width: 1200, height: 812});
        await expect(page.locator(".cz-root")).not.toHaveClass(/cz-menu-open/);
        await expect(page.locator(".cz-scroll")).toBeFocused();
    });
});
