import type {Page} from "@playwright/test";
import {ALL_ROUTES, NAME, NAV_ROUTES} from "./data";
import {expect, mainNav, test, titleOf} from "./fixtures";
import {type Lang, topLevelKeys, tr} from "./i18n";

const switchButton = (page: Page, lang: Lang) =>
    page.getByRole("button", {name: tr(lang, "nav.lang")});

test.describe("language", () => {
    test("E2E-I18N-01 switch language to English and back", async ({page}) => {
        await page.goto("/");
        await expect(page.locator("html")).toHaveAttribute("lang", "fr");
        await switchButton(page, "fr").click();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        for (const route of NAV_ROUTES) {
            await expect(mainNav(page, "en").getByRole("link", {name: tr("en", `pages.${route.id}`), exact: true})).toBeVisible();
        }
        await expect(page.locator(".cz-hero .cz-lead")).toHaveText(tr("en", "home.intro"));
        await expect(page).toHaveTitle(titleOf("en", "accueil"));
        await switchButton(page, "en").click();
        await expect(page.locator("html")).toHaveAttribute("lang", "fr");
        await expect(page.locator(".cz-hero .cz-lead")).toHaveText(tr("fr", "home.intro"));
        await expect(page).toHaveTitle(titleOf("fr", "accueil"));
    });

    test.describe("English browser", () => {
        test.use({locale: "en-US"});

        test("E2E-I18N-02 language is detected and the choice persists", async ({page}) => {
            await page.goto("/");
            await expect(page.locator("html")).toHaveAttribute("lang", "en");
            await expect(page).toHaveTitle(titleOf("en", "accueil"));
            await switchButton(page, "en").click();
            await expect(page.locator("html")).toHaveAttribute("lang", "fr");
            await page.reload();
            await expect(page.locator("html")).toHaveAttribute("lang", "fr");
            await expect(page).toHaveTitle(titleOf("fr", "accueil"));
        });
    });

    for (const lang of ["fr", "en"] as const) {
        test.describe(`${lang} browser`, () => {
            test.use({locale: lang === "fr" ? "fr-CA" : "en-US"});

            for (const route of ALL_ROUTES) {
                test(`E2E-I18N-03 no untranslated key on ${route.path} in ${lang}`, async ({page}) => {
                    await page.goto(route.path);
                    await expect(page).toHaveTitle(titleOf(lang, route.id));
                    await expect(page).toHaveTitle(new RegExp(`${NAME}$`));
                    const keyPattern = new RegExp(`\\b(${topLevelKeys(lang).join("|")})\\.[a-z0-9]`);
                    await expect(page.locator("body")).not.toHaveText(keyPattern);
                });
            }
        });
    }
});
