import {CHAPTER_IDS} from "./data";
import {expect, test, titleOf} from "./fixtures";
import {tr, trKeys} from "./i18n";

const GROUP_IDS = trKeys("fr", "groups.items");
const TEAM_COUNT = 2;

test.describe("groups", () => {
    test("E2E-GRP-01 groups page", async ({page}) => {
        await page.goto("/groupes");
        await expect(page).toHaveTitle(titleOf("fr", "groupes"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "groups.title"));
        const timeline = page.getByRole("region", {name: tr("fr", "groups.timeline")});
        await expect(timeline).toBeVisible();
        await expect(timeline.locator(".cz-gr")).toHaveCount(GROUP_IDS.length);
        await expect(timeline.locator(".cz-gr-bar.cz-team")).toHaveCount(TEAM_COUNT);
        await expect(timeline.locator(".cz-gr-bar.cz-active")).toHaveCount(3);
        const teams = page.locator("section.cz-sec").filter({has: page.getByRole("heading", {level: 2, name: tr("fr", "groups.teams"), exact: true})});
        const clubs = page.locator("section.cz-sec").filter({has: page.getByRole("heading", {level: 2, name: tr("fr", "groups.clubs"), exact: true})});
        await expect(teams.locator(".cz-grp")).toHaveCount(TEAM_COUNT);
        await expect(clubs.locator(".cz-grp")).toHaveCount(GROUP_IDS.length - TEAM_COUNT);
        await expect(page.locator(".cz-grp .cz-now")).toHaveCount(3);
        await expect(page.locator(".cz-grp .cz-now").first()).toHaveText(tr("fr", "groups.active"));
        await expect(page.locator(".cz-head .cz-eyebrow")).toHaveText(
            tr("fr", "groups.eyebrow", {teams: TEAM_COUNT, clubs: GROUP_IDS.length - TEAM_COUNT}),
        );
        for (const id of GROUP_IDS) {
            await expect(page.getByRole("heading", {level: 3, name: tr("fr", `groups.items.${id}.title`), exact: true})).toHaveCount(1);
        }
    });
});

test.describe("about", () => {
    test("E2E-ABOUT-01 about chapters", async ({page}) => {
        await page.goto("/apropos");
        await expect(page).toHaveTitle(titleOf("fr", "apropos"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "about.title"));
        const rail = page.getByRole("navigation", {name: tr("fr", "about.rail")});
        const steps = rail.getByRole("button");
        await expect(steps).toHaveCount(CHAPTER_IDS.length);
        for (let index = 0; index < CHAPTER_IDS.length; index += 1) {
            const id = CHAPTER_IDS[index];
            await steps.nth(index).click();
            await expect(steps.nth(index)).toHaveAttribute("aria-current", "step");
            await expect(rail.locator("[aria-current='step']")).toHaveCount(1);
            await expect(page.getByRole("heading", {level: 2, name: tr("fr", `about.chapters.${id}.heading`), exact: true})).toBeInViewport();
        }
        await expect(page.getByRole("list", {name: tr("fr", "about.skills")}).first()).toBeVisible();
        await expect(page.getByRole("list", {name: tr("fr", "about.skills")}).first().getByRole("listitem").first()).toBeVisible();
    });
});

test.describe("groups timeline axis", () => {
    for (const year of [2027, 2028, 2029, 2030, 2033, 2040]) {
        test(`E2E-GRP-02 year labels do not overlap on mobile in ${year}`, async ({page}) => {
            await page.clock.setFixedTime(new Date(`${year}-01-02T12:00:00`));
            await page.setViewportSize({width: 375, height: 812});
            await page.goto("/groupes");
            const labels = page.locator(".cz-gaxis span");
            await expect(labels.last()).toHaveText(String(year));
            const boxes = await labels.evaluateAll((spans) => spans.map((span) => {
                const {left, right} = span.getBoundingClientRect();
                return {left, right};
            }));
            for (let index = 1; index < boxes.length; index += 1) {
                expect(boxes[index].left).toBeGreaterThanOrEqual(boxes[index - 1].right);
            }
        });
    }
});
