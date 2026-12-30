import type {Page} from "@playwright/test";
import {NAME, NAV_ROUTES} from "./data";
import {expect, mainNav, navLink, stubDevice, test, titleOf} from "./fixtures";
import {tr} from "./i18n";

const h1 = (page: Page) => page.getByRole("heading", {level: 1});

test.describe("navigation", () => {
    test("E2E-NAV-01 each main nav link opens its page", async ({page}) => {
        await page.goto("/");
        for (const route of NAV_ROUTES) {
            await navLink(page, route.id).click();
            await expect(page).toHaveURL(new RegExp(`${route.path}$`));
            await expect(page).toHaveTitle(titleOf("fr", route.id));
            await expect(navLink(page, route.id)).toHaveAttribute("aria-current", "page");
            await expect(mainNav(page).locator("a[aria-current='page']")).toHaveCount(1);
            await expect(h1(page)).toBeVisible();
            await expect(h1(page)).toHaveCount(1);
        }
    });

    test("E2E-NAV-02 brand link returns home", async ({page}) => {
        await page.goto("/contact");
        await page.getByRole("link", {name: tr("fr", "nav.homeLabel")}).click();
        await expect(page).toHaveURL(/\/$/);
        await expect(page).toHaveTitle(titleOf("fr", "accueil"));
        await expect(mainNav(page).locator("a[aria-current='page']")).toHaveCount(0);
    });

    test("E2E-NAV-03 clicking the active link scrolls to top", async ({page}) => {
        await page.goto("/projets");
        const scroller = page.locator(".cz-scroll");
        await scroller.evaluate((node) => node.scrollTo(0, node.scrollHeight));
        await expect(scroller).not.toHaveJSProperty("scrollTop", 0);
        await navLink(page, "projets").click();
        await expect(page).toHaveURL(/\/projets$/);
        await expect(scroller).toHaveJSProperty("scrollTop", 0);
    });

    test("E2E-NAV-04 browser history is followed", async ({page}) => {
        await page.goto("/");
        await navLink(page, "projets").click();
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await navLink(page, "contact").click();
        await expect(page).toHaveTitle(titleOf("fr", "contact"));
        await page.goBack();
        await expect(page).toHaveURL(/\/projets$/);
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect(h1(page)).toHaveAccessibleName(tr("fr", "projects.title"));
        await page.goBack();
        await expect(page).toHaveURL(/\/$/);
        await expect(page).toHaveTitle(titleOf("fr", "accueil"));
        await expect(h1(page)).toHaveAccessibleName(NAME);
        await page.goForward();
        await expect(page).toHaveURL(/\/projets$/);
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect(h1(page)).toHaveAccessibleName(tr("fr", "projects.title"));
    });

    test.describe("mobile", () => {
        test.use({viewport: {width: 375, height: 812}});

        test("E2E-NAV-05 burger menu opens, navigates and closes", async ({page}) => {
            await page.goto("/");
            const burger = page.getByRole("button", {name: tr("fr", "nav.menu")});
            const menu = page.locator(".cz-menu");
            await expect(burger).toHaveAttribute("aria-expanded", "false");
            await burger.click();
            await expect(burger).toHaveAttribute("aria-expanded", "true");
            await expect(menu.getByRole("link")).toHaveCount(NAV_ROUTES.length + 1);
            await expect(menu.getByRole("link", {name: tr("fr", "nav.home"), exact: true})).toBeVisible();
            await menu.getByRole("link", {name: tr("fr", "pages.projets"), exact: true}).click();
            await expect(page).toHaveURL(/\/projets$/);
            await expect(burger).toHaveAttribute("aria-expanded", "false");
            await burger.click();
            await expect(burger).toHaveAttribute("aria-expanded", "true");
            await page.keyboard.press("Escape");
            await expect(burger).toHaveAttribute("aria-expanded", "false");
        });
    });

    test("E2E-NAV-06 unknown route shows the 404 page", async ({page}) => {
        await page.goto("/ceci-nexiste-pas");
        await expect(page).toHaveTitle(titleOf("fr", "introuvable"));
        await expect(h1(page)).toHaveText(tr("fr", "notFound.title"));
        await expect(mainNav(page).locator("a[aria-current='page']")).toHaveCount(0);
        await page.locator(".cz-lost").getByRole("link", {name: tr("fr", "notFound.button")}).click();
        await expect(page).toHaveURL(/\/$/);
        await expect(page).toHaveTitle(titleOf("fr", "accueil"));
    });

    test("E2E-NAV-07 paths are case-insensitive and tolerate a trailing slash", async ({page}) => {
        await page.goto("/Projets/");
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await page.goto("/PROJETS");
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect(page).toHaveTitle(new RegExp(`${NAME}$`));
    });

    test.describe("reduced motion", () => {
        test.use({reducedMotion: "reduce", motion: "auto"});

        test("E2E-MOTION-01 navigation skips the transition phase", async ({page}) => {
            await page.addInitScript(() => {
                const flags = window as unknown as { __sawOut: boolean };
                flags.__sawOut = false;
                new MutationObserver((records) => {
                    for (const record of records) {
                        if (record.target instanceof Element && record.target.classList.contains("cz-out")) {
                            flags.__sawOut = true;
                        }
                    }
                }).observe(document, {subtree: true, attributes: true, attributeFilter: ["class"]});
            });
            await stubDevice(page, {cores: 8, memory: 8});
            await page.goto("/");
            await expect(page.locator(".cz-root")).toHaveClass(/cz-reduced/);
            await expect(page.locator(".cz-root")).not.toHaveClass(/cz-lite/);
            await navLink(page, "projets").click();
            await expect(page).toHaveTitle(titleOf("fr", "projets"));
            await expect(h1(page)).toHaveText(tr("fr", "projects.title"));
            expect(await page.evaluate(() => (window as unknown as { __sawOut: boolean }).__sawOut)).toBe(false);
        });
    });

    test("E2E-NAV-08 going back during the page transition keeps the page visible", async ({page}) => {
        await page.goto("/projets");
        await navLink(page, "etudes").click();
        await expect(page.locator(".cz-page")).not.toHaveClass(/cz-pre|cz-out/);
        await page.evaluate(() => {
            document.querySelector<HTMLElement>(".cz-links a[href='/contact']")?.click();
            window.setTimeout(() => window.history.back(), 100);
        });
        await page.waitForURL(/etudes$/);
        await expect(page.locator(".cz-page")).not.toHaveClass(/cz-out/);
    });
});
