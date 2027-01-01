import {expect, test} from "./fixtures";

const SITE_ORIGIN = "https://willbl.ca";
const PATHS_UNDER_TEST = ["/", "/projets", "/projets/flapeeg", "/projets/factionwar", "/projets/pepsreservationbot",
    "/experience", "/etudes", "/groupes", "/contact", "/apropos"];

test.describe("search engines", () => {
    test("E2E-SEO-01 an unknown page is not indexable", async ({page}) => {
        await page.goto("/inexistant-xyz");
        await expect(page.locator("meta[name='robots']")).toHaveAttribute("content", "noindex");
        await expect(page.locator("link[rel='canonical']")).toHaveCount(0);
    });

    test("E2E-SEO-02 the sitemap lists every page", async ({request}) => {
        const xml = await (await request.get("/sitemap.xml")).text();
        const listed = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
        expect(listed).toEqual(PATHS_UNDER_TEST.map((path) => `${SITE_ORIGIN}${path}`));
        expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
    });
});
