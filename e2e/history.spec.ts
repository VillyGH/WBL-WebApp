import type {Page} from "@playwright/test";
import {expect, projectCard, test, titleOf} from "./fixtures";
import {tr} from "./i18n";

const scroller = (page: Page) => page.locator(".cz-scroll");
const chip = (page: Page, id: string) => page.locator(".cz-chip").filter({hasText: tr("fr", `projects.filters.${id}`)});

test.describe("history", () => {
    test("E2E-HIST-01 back restores the scroll position", async ({page}) => {
        await page.goto("/projets");
        const link = projectCard(page, "factionwar").getByRole("link").first();
        await link.scrollIntoViewIfNeeded();
        const before = await scroller(page).evaluate((node) => node.scrollTop);
        expect(before).toBeGreaterThan(0);
        await link.dispatchEvent("click");
        await expect(page).toHaveTitle(titleOf("fr", "factionwar"));
        await expect.poll(() => scroller(page).evaluate((node) => node.scrollTop)).toBe(0);
        await page.goBack();
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect.poll(async () => Math.abs(await scroller(page).evaluate((node) => node.scrollTop) - before))
            .toBeLessThan(5);
    });

    test("E2E-HIST-02 back keeps the project filter", async ({page}) => {
        await page.goto("/projets");
        await chip(page, "jeux").click();
        await expect(page).toHaveURL(/\/projets\?domaine=jeux$/);
        await projectCard(page, "factionwar").getByRole("link").first().click();
        await expect(page).toHaveTitle(titleOf("fr", "factionwar"));
        await page.goBack();
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect(chip(page, "jeux")).toHaveAttribute("aria-pressed", "true");
        await chip(page, "tous").click();
        await expect(page).toHaveURL(/\/projets$/);
    });

    test("E2E-HIST-03 an unknown filter shows every project", async ({page}) => {
        await page.goto("/projets?domaine=inconnu");
        await expect(chip(page, "tous")).toHaveAttribute("aria-pressed", "true");
    });

    test("E2E-HIST-04 leaving and returning during the transition follows the address", async ({page}) => {
        await page.goto("/projets?domaine=jeux");
        await expect(chip(page, "jeux")).toHaveAttribute("aria-pressed", "true");
        await page.evaluate(() => {
            document.querySelector<HTMLElement>(".cz-brand")?.click();
            window.setTimeout(() => document.querySelector<HTMLElement>(".cz-links a[href='/projets']")?.click(), 100);
        });
        await page.waitForURL(/\/projets$/);
        await expect(chip(page, "tous")).toHaveAttribute("aria-pressed", "true");
    });
});
