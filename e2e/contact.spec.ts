import type {Page} from "@playwright/test";
import {CONTACT_ENDPOINT, MESSAGE_MAX, SOCIALS, VALID_MESSAGE} from "./data";
import {expect, test, titleOf} from "./fixtures";
import {tr} from "./i18n";

const FIELDS = ["name", "email", "subject", "message"] as const;

const field = (page: Page, id: (typeof FIELDS)[number]) => page.locator(`#contact-${id}`);
const send = (page: Page) => page.getByRole("button", {name: tr("fr", "contact.send")});

async function fillForm(page: Page, values: Record<(typeof FIELDS)[number], string> = VALID_MESSAGE): Promise<void> {
    for (const id of FIELDS) {
        await field(page, id).fill(values[id]);
    }
}

test.describe("contact", () => {
    test.beforeEach(async ({page}) => {
        await page.goto("/contact");
        await expect(page).toHaveTitle(titleOf("fr", "contact"));
    });

    test("E2E-CONTACT-01 empty submission is rejected client-side", async ({page, formspree}) => {
        await send(page).click();
        for (const id of FIELDS) {
            await expect(page.locator(`#contact-${id}-error`)).toHaveText(tr("fr", `contact.fields.${id}.error`));
            await expect(field(page, id)).toHaveAttribute("aria-invalid", "true");
        }
        await expect(page.locator("[aria-invalid='true']")).toHaveCount(FIELDS.length);
        await expect(field(page, "name")).toBeFocused();
        expect(formspree.requests).toHaveLength(0);
    });

    for (const email of ["o'brien@exemple.com", "a!#$%&*/=?^{}~@exemple.com", "rené@exemple.com", "info@éxemple.com"]) {
        test(`E2E-CONTACT-10 accepts ${email}`, async ({page, formspree}) => {
            await fillForm(page, {...VALID_MESSAGE, email});
            await send(page).click();
            await expect(page.locator(".cz-ok")).toBeVisible();
            expect(formspree.requests).toHaveLength(1);
        });
    }

    for (const email of ["a@b", "a b@exemple.com", "a@@exemple.com", "@exemple.com", "a@exemple..com", "a@-exemple.com"]) {
        test(`E2E-CONTACT-11 refuses ${email}`, async ({page, formspree}) => {
            await fillForm(page, {...VALID_MESSAGE, email});
            await send(page).click();
            await expect(field(page, "email")).toHaveAttribute("aria-invalid", "true");
            expect(formspree.requests).toHaveLength(0);
        });
    }

    test("E2E-CONTACT-02 invalid email only", async ({page, formspree}) => {
        await fillForm(page, {...VALID_MESSAGE, email: "pas-un-courriel"});
        await send(page).click();
        await expect(page.locator("#contact-email-error")).toHaveText(tr("fr", "contact.fields.email.error"));
        await expect(page.locator("[aria-invalid='true']")).toHaveCount(1);
        await expect(field(page, "email")).toBeFocused();
        expect(formspree.requests).toHaveLength(0);
        await field(page, "email").fill(VALID_MESSAGE.email);
        await expect(page.locator("#contact-email-error")).toHaveText("");
        await expect(field(page, "email")).toHaveAttribute("aria-invalid", "false");
    });

    test("E2E-CONTACT-03 message length limit", async ({page}) => {
        const message = field(page, "message");
        await message.fill("x".repeat(MESSAGE_MAX - 1));
        await message.press("End");
        await message.pressSequentially("xx");
        await expect(message).toHaveValue("x".repeat(MESSAGE_MAX));
        await expect(message).toHaveAttribute("maxlength", String(MESSAGE_MAX));
        await expect(page.locator("label[for='contact-message'] small")).toHaveText(`${MESSAGE_MAX} / ${MESSAGE_MAX}`);
    });

    test("E2E-CONTACT-04 successful submission", async ({page, formspree}) => {
        await fillForm(page, {
            name: `  ${VALID_MESSAGE.name}  `,
            email: ` ${VALID_MESSAGE.email} `,
            subject: ` ${VALID_MESSAGE.subject}`,
            message: `${VALID_MESSAGE.message} `,
        });
        await send(page).click();
        const success = page.locator(".cz-ok");
        await expect(success.getByRole("heading", {name: tr("fr", "contact.success")})).toBeVisible();
        await expect(success).toBeFocused();
        expect(formspree.requests).toHaveLength(1);
        expect(formspree.requests[0].method).toBe("POST");
        expect(formspree.requests[0].url).toBe(CONTACT_ENDPOINT);
        expect(formspree.requests[0].contentType).toContain("application/json");
        expect(formspree.requests[0].body).toEqual(VALID_MESSAGE);
        await page.getByRole("button", {name: tr("fr", "contact.again")}).click();
        for (const id of FIELDS) {
            await expect(field(page, id)).toHaveValue("");
        }
    });

    test("E2E-CONTACT-05 server error", async ({page, formspree}) => {
        formspree.mode = "error";
        await fillForm(page);
        await send(page).click();
        await expect(page.getByRole("alert")).toHaveText(tr("fr", "contact.failure"));
        await expect(send(page)).toBeEnabled();
        for (const id of FIELDS) {
            await expect(field(page, id)).toHaveValue(VALID_MESSAGE[id]);
        }
        expect(formspree.requests).toHaveLength(1);
    });

    test("E2E-CONTACT-06 network failure", async ({page, formspree}) => {
        formspree.mode = "abort";
        await fillForm(page);
        await send(page).click();
        await expect(page.getByRole("alert")).toHaveText(tr("fr", "contact.failure"));
        await expect(send(page)).toBeEnabled();
        for (const id of FIELDS) {
            await expect(field(page, id)).toHaveValue(VALID_MESSAGE[id]);
        }
    });

    test("E2E-CONTACT-07 no double submission while sending", async ({page, formspree}) => {
        formspree.mode = "gated";
        await fillForm(page);
        await send(page).click();
        const sending = page.getByRole("button", {name: tr("fr", "contact.sending")});
        await expect(sending).toBeDisabled();
        await page.locator("form").evaluate((form: HTMLFormElement) => form.requestSubmit());
        await expect(sending).toBeDisabled();
        formspree.release();
        await expect(page.locator(".cz-ok").getByRole("heading", {name: tr("fr", "contact.success")})).toBeVisible();
        expect(formspree.requests).toHaveLength(1);
    });

    test("E2E-CONTACT-08 contact details and socials", async ({page}) => {
        const info = page.locator(".cz-info");
        await expect(info).toContainText(tr("fr", "site.place"));
        await expect(info).toContainText("willbl.ca");
        await expect(info).toContainText(tr("fr", "contact.french"));
        await expect(info).toContainText(tr("fr", "contact.english"));
        const socials = page.locator(".cz-social");
        await expect(socials).toHaveCount(SOCIALS.length);
        for (let index = 0; index < SOCIALS.length; index += 1) {
            await expect(socials.nth(index)).toContainText(SOCIALS[index].name);
            await expect(socials.nth(index)).toHaveAttribute("href", SOCIALS[index].url);
            await expect(socials.nth(index)).toHaveAttribute("target", "_blank");
            await expect(socials.nth(index)).toHaveAttribute("rel", /noopener/);
            await expect(socials.nth(index)).toHaveAttribute("rel", /noreferrer/);
        }
    });
});
