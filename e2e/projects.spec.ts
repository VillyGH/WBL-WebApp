import {AWARD_PROJECTS, CATEGORY_MEMBERS, DETAIL_PROJECTS, FILTER_ORDER, NEW_PROJECTS} from "./data";
import {expect, expectAllImagesLoaded, projectCard, test, titleOf} from "./fixtures";
import {tr, trKeys} from "./i18n";

const PROJECT_IDS = trKeys("fr", "projects.items");

test.describe("projects", () => {
    test("E2E-PROJ-01 projects list and counts", async ({page}) => {
        await page.goto("/projets");
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "projects.title"));
        const cards = page.locator(".cz-grid .cz-card");
        await expect(cards).toHaveCount(PROJECT_IDS.length);
        const chips = page.getByRole("group", {name: tr("fr", "projects.filterLabel")}).getByRole("button");
        await expect(chips.first().locator("small")).toHaveText(String(PROJECT_IDS.length));
        await expect(page.locator(".cz-head .cz-eyebrow")).toHaveText(
            tr("fr", "projects.eyebrow", {count: PROJECT_IDS.length, awards: AWARD_PROJECTS.length}),
        );
        await expect(cards.locator(".cz-card-t")).toHaveCount(PROJECT_IDS.length);
        await expect(cards.locator(".cz-tags")).toHaveCount(PROJECT_IDS.length);
        await expectAllImagesLoaded(cards.locator("img"));
    });

    test("E2E-PROJ-02 category filters", async ({page}) => {
        await page.goto("/projets");
        const chips = page.getByRole("group", {name: tr("fr", "projects.filterLabel")}).getByRole("button");
        const cards = page.locator(".cz-grid .cz-card");
        await expect(chips).toHaveCount(FILTER_ORDER.length);
        for (let index = 0; index < FILTER_ORDER.length; index += 1) {
            const id = FILTER_ORDER[index];
            const chip = chips.nth(index);
            await expect(chip).toContainText(tr("fr", `projects.filters.${id}`));
            await chip.click();
            for (let other = 0; other < FILTER_ORDER.length; other += 1) {
                await expect(chips.nth(other)).toHaveAttribute("aria-pressed", other === index ? "true" : "false");
            }
            const badge = (await chip.locator("small").textContent()) ?? "";
            await expect(cards).toHaveCount(Number(badge));
            if (id === "tous") {
                await expect(cards).toHaveCount(PROJECT_IDS.length);
                continue;
            }
            const members = CATEGORY_MEMBERS[id];
            await expect(cards).toHaveCount(members.length);
            for (const member of members) {
                await expect(projectCard(page, member)).toHaveCount(1);
            }
        }
    });

    test("E2E-PROJ-03 card destinations", async ({page}) => {
        await page.goto("/projets");
        const cards = page.locator(".cz-grid .cz-card");
        await expect(cards).toHaveCount(PROJECT_IDS.length);
        const links = await cards.locator(".cz-card-a").evaluateAll((nodes) => nodes.map((node) => ({
            href: node.getAttribute("href") ?? "",
            target: node.getAttribute("target"),
            rel: node.getAttribute("rel") ?? "",
        })));
        const internal = DETAIL_PROJECTS.map((item) => item.href);
        expect(links.filter((link) => link.href.startsWith("/")).map((link) => link.href).sort()).toEqual([...internal].sort());
        for (const link of links) {
            expect(link.href).not.toBe("");
            if (!link.href.startsWith("/")) {
                expect(link.href).toMatch(/^https:\/\//);
                expect(link.target).toBe("_blank");
                expect(link.rel).toContain("noopener");
                expect(link.rel).toContain("noreferrer");
            }
        }
        for (const item of DETAIL_PROJECTS) {
            await expect(projectCard(page, item.id).locator(".cz-card-a")).toHaveAttribute("href", item.href);
        }
    });

    test("E2E-PROJ-04 recently added projects are listed", async ({page}) => {
        await page.goto("/projets");
        for (const item of NEW_PROJECTS) {
            await expect(projectCard(page, item.id)).toHaveCount(1);
            await expect(projectCard(page, item.id).locator(".cz-card-a")).toHaveAttribute("href", item.href);
        }
    });

    test("E2E-PROJ-05 award badges", async ({page}) => {
        await page.goto("/projets");
        await expect(page.locator(".cz-grid .cz-award")).toHaveCount(AWARD_PROJECTS.length);
        for (const id of AWARD_PROJECTS) {
            await expect(projectCard(page, id).locator(".cz-award")).toHaveText(tr("fr", `projects.items.${id}.award`));
        }
    });
});
