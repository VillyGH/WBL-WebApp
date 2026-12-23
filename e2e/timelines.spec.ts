import {EXPERIENCE_IDS, ORGANISATIONS, SCHOOLS, STUDY_IDS} from "./data";
import {expect, expectAllImagesLoaded, test, titleOf} from "./fixtures";
import {tr, trList} from "./i18n";

test.describe("experience", () => {
    test("E2E-EXP-01 experience timeline", async ({page}) => {
        await page.goto("/experience");
        await expect(page).toHaveTitle(titleOf("fr", "experience"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "experience.title"));
        const stops = page.locator("article.cz-stop");
        await expect(stops).toHaveCount(ORGANISATIONS.length);
        await expect(stops.locator("h2")).toHaveText([...ORGANISATIONS]);
        await expect(page.locator(".cz-now")).toHaveCount(1);
        await expect(stops.first().locator(".cz-now")).toHaveText(tr("fr", "experience.current"));
        await expect(stops.nth(2).locator(".cz-award")).toHaveText(tr("fr", "experience.items.ramq.mention"));
        await expect(page.locator(".cz-award")).toHaveCount(1);
        for (let index = 0; index < EXPERIENCE_IDS.length; index += 1) {
            const id = EXPERIENCE_IDS[index];
            const tasks = trList("fr", `experience.items.${id}.tasks`);
            await expect(stops.nth(index).locator("li")).toHaveText(tasks);
            await expect(stops.nth(index)).toContainText(tr("fr", `experience.items.${id}.role`));
            await expectAllImagesLoaded(stops.nth(index).locator("img"));
        }
    });
});

test.describe("studies", () => {
    test("E2E-STU-01 studies timeline", async ({page}) => {
        await page.goto("/etudes");
        await expect(page).toHaveTitle(titleOf("fr", "etudes"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "studies.title"));
        const steps = page.locator("article.cz-step");
        await expect(steps).toHaveCount(SCHOOLS.length);
        await expect(steps.locator("h2")).toHaveText([...SCHOOLS]);
        await expect(page.locator(".cz-now")).toHaveCount(1);
        await expect(steps.first().locator(".cz-now")).toHaveText(tr("fr", "studies.current"));
        for (let index = 0; index < STUDY_IDS.length; index += 1) {
            const id = STUDY_IDS[index];
            await expect(steps.nth(index)).toContainText(tr("fr", `studies.items.${id}.degree`));
            await expectAllImagesLoaded(steps.nth(index).locator("img"));
        }
    });
});
