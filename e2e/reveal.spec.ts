import type {Page} from "@playwright/test";
import {expect, stubDevice, test} from "./fixtures";

const PAGES = [
    {path: "/projets", cards: ".cz-grid .cz-card"},
    {path: "/experience", cards: ".cz-stop-card"},
];

const VIEWPORTS = [
    {name: "desktop", use: {viewport: {width: 1280, height: 720}}},
    {name: "mobile", use: {viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}},
];

const shown = (page: Page, cards: string) => page.locator(cards).evaluateAll((elements) => elements.map((element) => {
    const style = getComputedStyle(element);
    return style.opacity === "1"
        && ["none", "0px"].includes(style.translate)
        && ["none", "1"].includes(style.scale)
        && ["none", "0deg"].includes(style.rotate);
}));

const allShown = (page: Page, cards: string) => shown(page, cards).then((states) => states.length > 0 && states.every(Boolean));

async function scrollThrough(page: Page): Promise<void> {
    const scroller = page.locator(".cz-scroll");
    const {step, max} = await scroller.evaluate((el) => ({step: el.clientHeight / 2, max: el.scrollHeight - el.clientHeight}));
    for (let top = step; top < max + step; top += step) {
        await scroller.evaluate((el, to) => el.scrollTo({top: to, behavior: "instant"}), top);
        await page.waitForTimeout(100);
    }
}

for (const viewport of VIEWPORTS) {
    test.describe(`card reveal, ${viewport.name}`, () => {
        test.use(viewport.use);

        for (const {path, cards} of PAGES) {
            test(`E2E-REVEAL-01 ${path} reveals each card when it is scrolled to`, async ({page}) => {
                await page.goto(path);
                const last = page.locator(cards).last();
                await expect(page.locator(cards).first()).toHaveCSS("opacity", "1");
                await page.waitForTimeout(2000);
                await expect(last).toHaveCSS("opacity", "0");
                await scrollThrough(page);
                await expect.poll(() => allShown(page, cards)).toBe(true);
            });

            test(`E2E-REVEAL-02 ${path} shows every card at once in the lite mode`, async ({page}) => {
                await page.addInitScript(() => window.localStorage.setItem("wbl-motion", "lite"));
                await page.goto(path);
                await expect(page.locator(".cz-root")).toHaveClass(/cz-lite/);
                await expect(page.locator(cards).first()).toBeAttached();
                expect(await allShown(page, cards)).toBe(true);
            });
        }
    });

    test.describe(`card reveal with reduced motion, ${viewport.name}`, () => {
        test.use({...viewport.use, motion: "auto", reducedMotion: "reduce"});

        for (const {path, cards} of PAGES) {
            test(`E2E-REVEAL-03 ${path} shows every card at once`, async ({page}) => {
                await stubDevice(page, {cores: 8, memory: 8});
                await page.goto(path);
                await expect(page.locator(".cz-root")).toHaveClass(/cz-reduced/);
                await expect(page.locator(cards).first()).toBeAttached();
                expect(await allShown(page, cards)).toBe(true);
            });
        }
    });
}

test.describe("card reveal without a working observer", () => {
    const failures = {
        missing: () => Object.defineProperty(window, "IntersectionObserver", {configurable: true, value: undefined}),
        throwing: () => Object.defineProperty(window, "IntersectionObserver", {
            configurable: true,
            value: class {
                constructor() {
                    throw new Error("blocked");
                }
            },
        }),
        silent: () => Object.defineProperty(window, "IntersectionObserver", {
            configurable: true,
            value: class {
                observe(): void {
                }

                unobserve(): void {
                }

                disconnect(): void {
                }
            },
        }),
    };

    for (const [name, script] of Object.entries(failures)) {
        for (const {path, cards} of PAGES) {
            test(`E2E-REVEAL-04 ${path} stays readable when the observer is ${name}`, async ({page}) => {
                await page.addInitScript(script);
                await page.goto(path);
                await expect.poll(() => allShown(page, cards), {timeout: 8000}).toBe(true);
            });
        }
    }
});

test.describe("card reveal in a background tab", () => {
    test("E2E-REVEAL-07 a hidden page keeps its reveal animations for later", async ({page}) => {
        await page.addInitScript(() => {
            Object.defineProperty(document, "hidden", {
                configurable: true,
                get: () => !(window as unknown as { shown?: boolean }).shown,
            });
            Object.defineProperty(window, "IntersectionObserver", {
                configurable: true,
                value: class {
                    observe(): void {
                    }

                    unobserve(): void {
                    }

                    disconnect(): void {
                    }
                },
            });
        });
        await page.goto("/projets");
        await expect(page.locator(".cz-grid .cz-card").first()).toHaveCSS("opacity", "1");
        await page.waitForTimeout(4000);
        await expect(page.locator(".cz-grid .cz-card").last()).toHaveCSS("opacity", "0");
        await page.evaluate(() => {
            (window as unknown as { shown?: boolean }).shown = true;
        });
        await expect.poll(() => allShown(page, ".cz-grid .cz-card"), {timeout: 10_000}).toBe(true);
    });
});

test.describe("card reveal on a tall screen", () => {
    test.use({viewport: {width: 1280, height: 6000}});

    test("E2E-REVEAL-08 a working observer is kept when every card starts in view", async ({page}) => {
        await page.addInitScript(() => {
            const Native = window.IntersectionObserver;
            const counter = window as unknown as { disconnects: number };
            counter.disconnects = 0;
            window.IntersectionObserver = class extends Native {
                disconnect(): void {
                    counter.disconnects += 1;
                    super.disconnect();
                }
            };
        });
        await page.goto("/experience");
        const disconnects = () => page.evaluate(() => (window as unknown as { disconnects: number }).disconnects);
        await expect(page.locator(".cz-stop-card.cz-in")).toHaveCount(await page.locator(".cz-stop-card").count());
        const before = await disconnects();
        await page.waitForTimeout(4000);
        expect(await disconnects()).toBe(before);
    });
});

test.describe("card reveal and interaction", () => {
    test("E2E-REVEAL-05 every card reached with the keyboard gets revealed", async ({page}) => {
        await page.goto("/projets");
        const links = page.locator(".cz-grid .cz-card-a");
        await expect(links.first()).toBeVisible();
        const count = await links.count();
        await links.first().focus();
        for (let index = 0; index < count; index += 1) {
            await expect(links.nth(index)).toBeFocused();
            await expect(page.locator(".cz-grid .cz-card").nth(index)).toHaveCSS("opacity", "1");
            await page.keyboard.press("Tab");
        }
    });

    for (const {path, cards} of PAGES) {
        test(`E2E-REVEAL-06 ${path} reveals without layout shift`, async ({page}) => {
            await page.goto(path);
            await expect(page.locator(cards).first()).toHaveCSS("opacity", "1");
            await page.waitForTimeout(2000);
            const offsets = () => page.locator(cards).evaluateAll((elements) => elements.map((element) => {
                let top = 0;
                for (let node: HTMLElement | null = element as HTMLElement; node; node = node.offsetParent as HTMLElement | null) {
                    top += node.offsetTop;
                }
                return top;
            }));
            const before = await offsets();
            await page.evaluate(() => {
                const shifts: number[] = [];
                (window as unknown as { shifts: number[] }).shifts = shifts;
                new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        shifts.push((entry as unknown as { value: number }).value);
                    }
                }).observe({type: "layout-shift"});
            });
            await scrollThrough(page);
            await expect.poll(() => allShown(page, cards)).toBe(true);
            expect(await offsets()).toEqual(before);
            const total = await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts.reduce((a, b) => a + b, 0));
            expect(total).toBeLessThan(0.01);
        });
    }
});

test.describe("card reveal while scrolling", () => {
    test.use({viewport: {width: 1280, height: 720}});

    test("E2E-REVEAL-09 cards skipped by a jump to the end are revealed", async ({page}) => {
        await page.goto("/projets");
        const cards = page.locator(".cz-grid .cz-card");
        await expect(cards.first()).toHaveCSS("opacity", "1");
        await page.waitForTimeout(2000);
        await page.locator(".cz-scroll").evaluate((el) => el.scrollTo({top: el.scrollHeight, behavior: "instant"}));
        await expect.poll(() => cards.evaluateAll((all) => all.filter((card) => !card.classList.contains("cz-in")).length)).toBe(0);
    });

    test("E2E-REVEAL-10 cards stay clickable while the page scrolls", async ({page}) => {
        await page.goto("/projets");
        await expect(page.locator(".cz-grid .cz-card").first()).toHaveCSS("opacity", "1");
        const pointerEvents = await page.locator(".cz-scroll").evaluate(async (el) => {
            el.scrollTo({top: 200, behavior: "instant"});
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            return getComputedStyle(el.querySelector(".cz-card-a") as Element).pointerEvents;
        });
        expect(pointerEvents).toBe("auto");
    });
});
