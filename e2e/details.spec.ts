import {FACTIONWAR_JAR, PEPS} from "./data";
import {expect, expectAllImagesLoaded, expectImageLoaded, navLink, test, titleOf} from "./fixtures";
import {tr} from "./i18n";

test.describe("project details", () => {
    test("E2E-DET-01 FlapEEG detail page", async ({page}) => {
        await page.goto("/projets/flapeeg");
        await expect(page).toHaveTitle(titleOf("fr", "flapeeg"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "details.flapeeg.title"));
        await expect(page.locator(".cz-dhero .cz-award")).toHaveText(tr("fr", "details.flapeeg.award"));
        await expect(page.locator("video.cz-video")).toHaveAttribute("controls", "");
        await expect(page.locator(".cz-game iframe")).toHaveAttribute("src", "/game/index.html");
        await expect(page.locator(".cz-game iframe")).toHaveAttribute("title", tr("fr", "projects.gameTitle"));
        const download = page.getByRole("link", {name: tr("fr", "details.flapeeg.file")});
        await expect(download).toHaveAttribute("href", "/game/flapeeg.exe");
        await expect(download).toHaveAttribute("download", "");
        await expect(page.locator(".cz-back")).toContainText("←");
        await expect(page.locator(".cz-back")).toContainText(tr("fr", "projects.back"));
        await expectImageLoaded(page.locator(".cz-port img"));
        expect((await page.request.get("/game/index.html")).status()).toBe(200);
        expect((await page.request.head("/game/flapeeg.exe")).status()).toBe(200);
    });

    test("E2E-DET-02 FactionWar detail page", async ({page}) => {
        await page.goto("/projets/factionwar");
        await expect(page).toHaveTitle(titleOf("fr", "factionwar"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "details.factionwar.title"));
        await expect(page.locator(".cz-dhero .cz-award")).toHaveText(tr("fr", "details.factionwar.award"));
        const figures = page.locator("figure.cz-fig");
        await expect(figures).toHaveCount(2);
        await expect(page.getByRole("heading", {level: 2, name: tr("fr", "details.factionwar.settings")})).toBeVisible();
        await expect(page.getByRole("heading", {level: 2, name: tr("fr", "details.factionwar.inGame")})).toBeVisible();
        await expectAllImagesLoaded(figures.locator("img"));
        const download = page.getByRole("link", {name: tr("fr", "details.factionwar.file")});
        await expect(download).toHaveAttribute("href", FACTIONWAR_JAR);
        await expect(download).toHaveAttribute("rel", /noopener/);
        await expect(download).toHaveAttribute("rel", /noreferrer/);
        await expect(download).not.toHaveAttribute("download", /.*/);
    });

    test("E2E-DET-03 PepsReservationBot detail page", async ({page}) => {
        await page.goto("/projets/pepsreservationbot");
        await expect(page).toHaveTitle(titleOf("fr", "peps"));
        await expect(page.getByRole("heading", {level: 1})).toHaveText(tr("fr", "details.peps.title"));
        const visit = page.getByRole("link", {name: tr("fr", "projects.visit")});
        await expect(visit).toHaveAttribute("href", PEPS.site);
        await expect(visit).toHaveAttribute("target", "_blank");
        await expect(page.locator("iframe.cz-video")).toHaveAttribute("src", PEPS.embed);
        await expect(page.locator("iframe.cz-video")).toHaveAttribute("title", tr("fr", "details.peps.video"));
        const youtube = page.getByRole("link", {name: tr("fr", "projects.youtube")});
        await expect(youtube).toHaveAttribute("href", PEPS.video);
        await expect(youtube).toHaveAttribute("rel", /noopener/);
        for (const name of PEPS.downloads) {
            const link = page.getByRole("link", {name, exact: true});
            await expect(link).toHaveAttribute("href", `https://github.com/VillyGH/PepsReservationBot/releases/latest/download/${name}.zip`);
            await expect(link).toHaveAttribute("rel", /noopener/);
        }
    });

    test("E2E-DET-04 back link returns to projects and keeps the nav highlight", async ({page}) => {
        await page.goto("/projets/flapeeg");
        await expect(navLink(page, "projets")).toHaveAttribute("aria-current", "page");
        await page.locator(".cz-back").click();
        await expect(page).toHaveURL(/\/projets$/);
        await expect(page).toHaveTitle(titleOf("fr", "projets"));
    });
});
