import {expect, test} from "./fixtures";

test.describe("web manifest", () => {
    test("E2E-MANIFEST-01 name, colors and icons", async ({page, request}) => {
        const manifest = await (await request.get("/manifest.json")).json() as {
            name: string; theme_color: string; icons: { src: string; sizes: string }[];
        };
        expect(manifest.name).toBe("William Blanchet Lafrenière - Portfolio");
        await page.goto("/");
        await expect(page.locator("meta[name='theme-color']")).toHaveAttribute("content", manifest.theme_color);
        for (const size of ["192x192", "512x512"]) {
            const icon = manifest.icons.find((entry) => entry.sizes === size);
            const real = await page.evaluate(async (src) => {
                const image = new Image();
                image.src = src;
                await image.decode();
                return `${image.naturalWidth}x${image.naturalHeight}`;
            }, `/${icon?.src}`);
            expect(real).toBe(size);
        }
    });
});
