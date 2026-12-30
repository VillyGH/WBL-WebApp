import {expect, test} from "./fixtures";
import {tr} from "./i18n";

const SITE_ORIGIN = "https://willbl.ca";
test.describe("page metadata", () => {
    test("E2E-META-01 canonical address and description follow the page and language", async ({page}) => {
        await page.goto("/etudes");
        const canonical = page.locator("link[rel='canonical']");
        await expect(canonical).toHaveAttribute("href", `${SITE_ORIGIN}/etudes`);
        await expect(page.locator("meta[property='og:url']")).toHaveAttribute("content", `${SITE_ORIGIN}/etudes`);
        await expect(page.locator("meta[name='robots']")).toHaveCount(0);
        await expect(page.locator("meta[name='description']")).toHaveAttribute("content", tr("fr", "meta.description"));
        await page.locator(".cz-lang").click();
        await expect(page.locator("meta[name='description']")).toHaveAttribute("content", tr("en", "meta.description"));
    });

    test("E2E-META-02 the static document points to willbl.ca", async ({request}) => {
        const html = await (await request.get("/")).text();
        expect(html).not.toContain("pages.dev");
    });
});
