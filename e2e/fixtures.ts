import {expect, type Locator, type Page, type Route, test as base} from "@playwright/test";
import {CONTACT_ENDPOINT, NAME} from "./data";
import {type Lang, tr} from "./i18n";

export type FormspreeMode = "ok" | "error" | "abort" | "gated";

export interface RecordedRequest {
    method: string;
    url: string;
    contentType: string | undefined;
    body: Record<string, string>;
}

export interface Formspree {
    requests: RecordedRequest[];
    mode: FormspreeMode;
    release: () => void;
}

const LOCAL_HOST = "127.0.0.1";
const CORS = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "*",
};
const GAME_STUB = "<!doctype html><html lang=\"en\"><head><title>game</title></head><body></body></html>";

export type MotionChoice = "auto" | "full" | "lite";

export const MOTION_KEY = "wbl-motion";

export const test = base.extend<{ formspree: Formspree; motion: MotionChoice; motionChoice: void }>({
    motion: ["full", {option: true}],
    motionChoice: [
        async ({context, motion}, use) => {
            if (motion !== "auto") {
                await context.addInitScript(([key, value]) => {
                    if (!window.localStorage.getItem(key)) {
                        window.localStorage.setItem(key, value);
                    }
                }, [MOTION_KEY, motion]);
            }
            await use();
        },
        {auto: true},
    ],
    formspree: [
        async ({context}, use) => {
            let release: () => void = () => undefined;
            const gate = new Promise<void>((resolve) => {
                release = resolve;
            });
            const state: Formspree = {requests: [], mode: "ok", release};

            const answer = async (route: Route): Promise<void> => {
                const request = route.request();
                if (request.method() === "OPTIONS") {
                    await route.fulfill({status: 204, headers: CORS});
                    return;
                }
                state.requests.push({
                    method: request.method(),
                    url: request.url(),
                    contentType: request.headers()["content-type"],
                    body: JSON.parse(request.postData() ?? "{}") as Record<string, string>,
                });
                if (state.mode === "abort") {
                    await route.abort("failed");
                    return;
                }
                if (state.mode === "gated") {
                    await gate;
                }
                const failing = state.mode === "error";
                await route.fulfill({
                    status: failing ? 500 : 200,
                    headers: {...CORS, "content-type": "application/json"},
                    body: JSON.stringify(failing ? {error: "boom"} : {ok: true}),
                });
            };

            await context.route(CONTACT_ENDPOINT, answer);
            await context.route(
                (url) => url.hostname !== LOCAL_HOST && url.href !== CONTACT_ENDPOINT,
                (route) => route.request().resourceType() === "stylesheet"
                    ? route.fulfill({status: 200, contentType: "text/css", body: ""})
                    : route.fulfill({status: 200, contentType: "text/html", body: "<!doctype html><html><body></body></html>"}),
            );
            await context.route("**/game/index.html", (route) => route.fulfill({
                status: 200,
                contentType: "text/html",
                body: GAME_STUB,
            }));
            await use(state);
        },
        {auto: true},
    ],
});

export {expect};

export function titleOf(lang: Lang, pageId: string): string {
    return `${tr(lang, `pages.${pageId}`)} - ${NAME}`;
}

export function mainNav(page: Page, lang: Lang = "fr"): Locator {
    return page.getByRole("navigation", {name: tr(lang, "nav.main")});
}

export function navLink(page: Page, pageId: string, lang: Lang = "fr"): Locator {
    return mainNav(page, lang).getByRole("link", {name: tr(lang, `pages.${pageId}`), exact: true});
}

export function projectCard(page: Page, id: string, lang: Lang = "fr"): Locator {
    return page.locator(".cz-card").filter({
        has: page.getByRole("heading", {name: tr(lang, `projects.items.${id}.title`), level: 3, exact: true}),
    });
}

export async function expectImageLoaded(image: Locator): Promise<void> {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    await expect(image).not.toHaveJSProperty("naturalWidth", 0);
}

export async function expectAllImagesLoaded(images: Locator): Promise<void> {
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
        await expectImageLoaded(images.nth(index));
    }
}

export function digitsPattern(value: string): RegExp {
    return new RegExp(`^\\D*${value.split("").join("\\D*")}\\D*$`);
}
