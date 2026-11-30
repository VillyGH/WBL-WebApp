import {ALL_ROUTES, NAV_ROUTES} from "./data";
import {expect, mainNav, navLink, test, titleOf} from "./fixtures";

const SAME_ORIGIN = "http://127.0.0.1:4173";

test.describe("page structure", () => {
    for (const route of ALL_ROUTES) {
        test(`E2E-A11Y-01 landmarks and headings on ${route.path}`, async ({page}) => {
            await page.goto(route.path);
            await expect(page.getByRole("heading", {level: 1})).toHaveCount(1);
            await expect(page.getByRole("banner")).toHaveCount(1);
            await expect(page.getByRole("main")).toHaveCount(1);
            await expect(page.getByRole("contentinfo")).toHaveCount(1);
            await expect(mainNav(page)).toHaveCount(1);
            await expect(page.locator("html")).toHaveAttribute("lang", /^(fr|en)$/);
            expect(await page.locator("img:not([alt])").count()).toBe(0);
        });
    }
});

test.describe("mobile layout", () => {
    test.use({viewport: {width: 375, height: 812}});

    for (const route of ALL_ROUTES) {
        test(`E2E-RESP-01 no horizontal overflow on ${route.path}`, async ({page}) => {
            await page.goto(route.path);
            await expect(page.getByRole("heading", {level: 1})).toBeVisible();
            const scroller = page.locator(".cz-scroll");
            await scroller.evaluate((node) => node.scrollTo(0, node.scrollHeight));
            const widths = await page.evaluate(() => {
                const area = document.querySelector(".cz-scroll");
                return {
                    viewport: window.innerWidth,
                    document: document.documentElement.scrollWidth,
                    scroller: area ? area.scrollWidth : 0,
                    scrollerClient: area ? area.clientWidth : 0,
                };
            });
            expect(widths.document).toBeLessThanOrEqual(widths.viewport);
            expect(widths.scroller).toBeLessThanOrEqual(widths.scrollerClient);
        });
    }
});

test.describe("runtime health", () => {
    test("E2E-ERR-01 no runtime errors on any page", async ({page}) => {
        const problems: string[] = [];
        page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
        page.on("console", (message) => {
            const url = message.location().url;
            if (message.type() === "error" && (url === "" || url.startsWith(SAME_ORIGIN))) {
                problems.push(`console: ${message.text()}`);
            }
        });
        page.on("response", (response) => {
            if (response.url().startsWith(SAME_ORIGIN) && response.status() >= 400) {
                problems.push(`http ${response.status()}: ${response.url()}`);
            }
        });
        for (const route of ALL_ROUTES) {
            await page.goto(route.path);
            await expect(page.getByRole("heading", {level: 1})).toHaveCount(1);
        }
        await page.goto("/");
        for (const route of NAV_ROUTES) {
            await navLink(page, route.id).click();
            await expect(page).toHaveTitle(titleOf("fr", route.id));
        }
        expect(problems).toEqual([]);
    });
});
