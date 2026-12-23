import {
    AWARDS,
    DOORS,
    FEATURED,
    GITHUB_2026_TOTAL,
    GITHUB_ACCOUNTS,
    GITHUB_FACTS,
    GITHUB_YEARS,
    NAME,
    SKILL_GROUPS,
} from "./data";
import {digitsPattern, expect, projectCard, test, titleOf} from "./fixtures";
import {tr, trList} from "./i18n";

test.describe("home", () => {
    test("E2E-HOME-01 hero and page identity", async ({page}) => {
        await page.goto("/");
        await expect(page).toHaveTitle(titleOf("fr", "accueil"));
        await expect(page.getByRole("heading", {level: 1, name: NAME})).toBeVisible();
        await expect(page.locator(".cz-hero .cz-lead")).toHaveText(tr("fr", "home.intro"));
        await expect(page.locator(".cz-hero").getByRole("link", {name: tr("fr", "home.explore")})).toBeVisible();
        await expect(page.locator(".cz-hero").getByRole("link", {name: tr("fr", "home.contact")})).toBeVisible();
    });

    test("E2E-HOME-02 hero calls to action navigate", async ({page}) => {
        await page.goto("/");
        await page.locator(".cz-hero").getByRole("link", {name: tr("fr", "home.explore")}).click();
        await expect(page).toHaveURL(/\/projets$/);
        await page.goto("/");
        await page.locator(".cz-hero").getByRole("link", {name: tr("fr", "home.contact")}).click();
        await expect(page).toHaveURL(/\/contact$/);
    });

    test("E2E-HOME-03 featured projects cards", async ({page}) => {
        await page.goto("/");
        const cards = page.locator(".cz-feat .cz-card");
        await expect(cards).toHaveCount(FEATURED.length);
        await expect(cards.locator(".cz-card-t")).toHaveText(FEATURED.map((item) => tr("fr", `projects.items.${item.id}.title`)));
        for (const item of FEATURED) {
            const link = projectCard(page, item.id).locator(".cz-card-a");
            await expect(link).toHaveAttribute("href", item.href);
            if (item.href.startsWith("http")) {
                await expect(link).toHaveAttribute("target", "_blank");
                await expect(link).toHaveAttribute("rel", /noopener/);
                await expect(link).toHaveAttribute("rel", /noreferrer/);
            } else {
                await expect(link).not.toHaveAttribute("target", /.+/);
            }
        }
    });

    test("E2E-HOME-04 GitHub activity block", async ({page}) => {
        await page.goto("/");
        const facts = page.locator(".cz-facts .cz-fact");
        await facts.first().scrollIntoViewIfNeeded();
        await expect(facts).toHaveCount(GITHUB_FACTS.length);
        for (let index = 0; index < GITHUB_FACTS.length; index += 1) {
            await expect(facts.nth(index).locator(".cz-num")).toHaveText(digitsPattern(GITHUB_FACTS[index]));
        }
        const table = page.getByRole("table", {name: tr("fr", "github.byYear")});
        const rows = table.locator("tbody tr");
        await expect(rows).toHaveCount(GITHUB_YEARS.length);
        await expect(rows.locator("th")).toHaveText([...GITHUB_YEARS]);
        await expect(table.locator("thead th")).toHaveCount(GITHUB_ACCOUNTS.length + 2);
        await expect(rows.last().locator("td").last()).toHaveText(digitsPattern(GITHUB_2026_TOTAL));
        await expect(page.locator(".cz-langbar")).toHaveAttribute("role", "img");
        await expect(page.locator(".cz-langkey li")).toHaveCount(6);
        const accounts = page.locator(".cz-accts a");
        await expect(accounts).toHaveCount(GITHUB_ACCOUNTS.length);
        for (let index = 0; index < GITHUB_ACCOUNTS.length; index += 1) {
            await expect(accounts.nth(index)).toHaveAttribute("href", GITHUB_ACCOUNTS[index]);
        }
    });

    test("E2E-HOME-05 awards and doors navigate", async ({page}) => {
        await page.goto("/");
        const awards = page.locator(".cz-awards .cz-aw");
        await expect(awards).toHaveCount(AWARDS.length);
        for (let index = 0; index < AWARDS.length; index += 1) {
            await expect(awards.nth(index)).toContainText(AWARDS[index].year);
            await expect(awards.nth(index)).toContainText(tr("fr", `awards.${AWARDS[index].id}.title`));
            await expect(awards.nth(index)).toHaveAttribute("href", AWARDS[index].path);
        }
        for (const award of AWARDS) {
            await page.locator(".cz-awards .cz-aw", {hasText: tr("fr", `awards.${award.id}.title`)}).click();
            await expect(page).toHaveURL(new RegExp(`${award.path}$`));
            await page.goBack();
            await expect(page).toHaveURL(/\/$/);
        }
        const doors = page.locator(".cz-doors .cz-door");
        await expect(doors).toHaveCount(DOORS.length);
        await expect(doors.locator("svg.cz-door-ico")).toHaveCount(DOORS.length);
        await expect(doors.locator(".cz-door-n")).toHaveText(DOORS.map((_door, index) => `0${index + 1}`));
        await expect(page.locator(".cz-glyph")).toHaveCount(0);
        for (const door of DOORS) {
            await page.locator(".cz-doors .cz-door", {hasText: tr("fr", `pages.${door.id}`)}).click();
            await expect(page).toHaveURL(new RegExp(`${door.path}$`));
            await page.goBack();
            await expect(page).toHaveURL(/\/$/);
        }
    });

    test("E2E-HOME-06 skills shown as domain cards", async ({page}) => {
        await page.goto("/");
        const cards = page.locator(".cz-skillgrid .cz-skill");
        await expect(cards).toHaveCount(SKILL_GROUPS.length);
        await expect(page.locator(".cz-skymap")).toHaveCount(0);
        for (let index = 0; index < SKILL_GROUPS.length; index += 1) {
            const id = SKILL_GROUPS[index];
            const items = trList("fr", `skills.${id}.items`);
            const card = cards.nth(index);
            await expect(card.getByRole("heading", {level: 3})).toHaveText(tr("fr", `skills.${id}.title`));
            await expect(card.locator(".cz-skill-n")).toHaveText(`0${index + 1}`);
            await expect(card).toContainText(tr("fr", "home.skillsCount_other", {count: items.length}));
            await expect(card.getByRole("listitem")).toHaveText(items);
        }
    });
});
