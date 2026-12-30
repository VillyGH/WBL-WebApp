import {expect, test} from "./fixtures";
import {tr} from "./i18n";

const MODE_KEY = "wbl-mode";

test.describe("dark system preference", () => {
    test.use({colorScheme: "dark"});

    test("E2E-THEME-01 toggle light and dark", async ({page}) => {
        await page.goto("/");
        const root = page.locator(".cz-root");
        const toggle = page.getByRole("button", {name: tr("fr", "nav.mode")});
        await expect(root).toHaveAttribute("data-mode", "dark");
        await toggle.click();
        await expect(root).toHaveAttribute("data-mode", "light");
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MODE_KEY)).toBe("light");
        await toggle.click();
        await expect(root).toHaveAttribute("data-mode", "dark");
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MODE_KEY)).toBe("dark");
    });
});

test.describe("light system preference", () => {
    test.use({colorScheme: "light"});

    test("E2E-THEME-02 system default and stored choice", async ({page}) => {
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).toHaveAttribute("data-mode", "light");
        await page.evaluate((key) => window.localStorage.setItem(key, "dark"), MODE_KEY);
        await page.reload();
        await expect(root).toHaveAttribute("data-mode", "dark");
    });

    test("E2E-THEME-03 without a choice the site keeps following the system", async ({page}) => {
        await page.goto("/");
        const root = page.locator(".cz-root");
        await expect(root).toHaveAttribute("data-mode", "light");
        await page.emulateMedia({colorScheme: "dark"});
        await page.reload();
        await expect(root).toHaveAttribute("data-mode", "dark");
        expect(await page.evaluate((key) => window.localStorage.getItem(key), MODE_KEY)).toBeNull();
    });
});
