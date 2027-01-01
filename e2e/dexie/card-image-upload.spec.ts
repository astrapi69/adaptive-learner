/**
 * Card image upload — Lesson Creator card editor (#1763 / #1764).
 *
 * Dexie build, NO backend, no AI key. Exercises the REAL browser-only
 * image pipeline that the unit tests (card-image.test.ts,
 * CardImageField.test.tsx) can only mock: a genuine file-input upload
 * decoded by ``new Image()`` and re-encoded through a real canvas
 * (``processCardImageFile``), the live 64x64 preview, the Remove control,
 * the unsupported-type inline error (role=alert), and the "Advanced:
 * asset path" fallback toggle.
 *
 * Scope note: the export -> re-import round-trip of an uploaded data-URI
 * image is pure serialization and stays covered at unit level
 * (card-image.test.ts + lesson-import.test.ts). This spec covers the
 * interactive, browser-dependent half that only runs in a real page.
 *
 * STABLE SELECTORS ONLY: the ``card-image-*`` testids (idPrefix "card"
 * on the add-form CardImageField) + the create-lesson step anchors.
 */

import {readFileSync} from "node:fs";

import {expect, test, type Page} from "@playwright/test";

import {declineDraftPrompt} from "../helpers";

/** A real, decodable 1x1 PNG. ``processCardImageFile`` loads it via
 *  ``new Image()`` and re-encodes it on a canvas, so the bytes must be a
 *  genuine image the browser can decode — not an arbitrary blob. */
const PNG_1x1_BASE64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

/** A picture of random dots, drawn by the browser: nothing in it compresses. */
async function largePicture(page: Page, width: number, height: number) {
    const url = await page.evaluate(
        ([w, h]) => {
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const context = canvas.getContext("2d")!;
            const dots = context.createImageData(w, h);
            for (let i = 0; i < dots.data.length; i++) dots.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
            context.putImageData(dots, 0, 0);
            return canvas.toDataURL("image/png");
        },
        [width, height],
    );
    return {name: "large.png", mimeType: "image/png", buffer: Buffer.from(url.split(",")[1], "base64")};
}

/** Reach the card editor (step 2), where the add-form CardImageField
 *  renders under the "card" testid prefix. */
async function openCardEditor(page: Page): Promise<void> {
    await page.goto("/create-lesson");
    await expect(page.getByTestId("create-lesson-page")).toBeVisible({
        timeout: 15000,
    });
    await declineDraftPrompt(page);
    await page.getByTestId("create-lesson-title").fill("E2E Image Cards");
    await page.getByTestId("create-lesson-next").click();
    // Step 2 — the card editor add-form carries the image field.
    await expect(page.getByTestId("card-image-upload")).toBeVisible({
        timeout: 10000,
    });
}

test.describe("Card image upload (#1763/#1764)", () => {
    test("upload -> 64x64 preview -> Remove restores the upload button", async ({
        page,
    }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));

        await openCardEditor(page);

        // Before upload: the upload button is shown, no preview.
        await expect(page.getByTestId("card-image-preview")).toHaveCount(0);

        // Upload a real PNG via the hidden file input (the visible
        // "Upload image" button just proxies a click to it).
        await page.getByTestId("card-image-file").setInputFiles({
            name: "card.png",
            mimeType: "image/png",
            buffer: Buffer.from(PNG_1x1_BASE64, "base64"),
        });

        // The canvas re-encode produces a data URI -> preview appears, the
        // upload button is replaced by Remove.
        const preview = page.getByTestId("card-image-preview");
        await expect(preview).toBeVisible({timeout: 10000});
        await expect(preview).toHaveJSProperty("tagName", "IMG");
        await expect(preview).toHaveAttribute("src", /^data:image\//);
        await expect(page.getByTestId("card-image-upload")).toHaveCount(0);

        // Remove clears it: back to the upload button, no preview.
        await page.getByTestId("card-image-remove").click();
        await expect(page.getByTestId("card-image-preview")).toHaveCount(0);
        await expect(page.getByTestId("card-image-upload")).toBeVisible();

        expect(errors, `page errors: ${errors.join("; ")}`).toEqual([]);
    });

    test("unsupported file type shows an inline role=alert error, no crash", async ({
        page,
    }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));

        await openCardEditor(page);

        // A text file is not an accepted card-image type
        // (ACCEPTED_CARD_IMAGE_TYPES = jpeg/png/webp) -> friendly inline
        // error, no preview, no crash.
        await page.getByTestId("card-image-file").setInputFiles({
            name: "notes.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("not an image", "utf-8"),
        });

        const err = page.getByTestId("card-image-error");
        await expect(err).toBeVisible({timeout: 5000});
        await expect(err).toHaveAttribute("role", "alert");
        await expect(page.getByTestId("card-image-preview")).toHaveCount(0);
        // The upload button is still there — the field recovered.
        await expect(page.getByTestId("card-image-upload")).toBeVisible();

        expect(errors, `page errors: ${errors.join("; ")}`).toEqual([]);
    });

    test("Advanced asset-path toggle reveals the manual path field", async ({
        page,
    }) => {
        await openCardEditor(page);

        // The manual path input is hidden behind the Advanced toggle
        // (kept for repo-published sets that reference assets/ images).
        await expect(page.getByTestId("card-image-path")).toHaveCount(0);
        const toggle = page.getByTestId("card-image-path-toggle");
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await toggle.click();

        const pathInput = page.getByTestId("card-image-path");
        await expect(pathInput).toBeVisible();
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await pathInput.fill("img/bonjour.png");
        await expect(pathInput).toHaveValue("img/bonjour.png");
    });

    test("TC-0444: a large picture is scaled down, and a broken one is refused", async ({page}) => {
        await openCardEditor(page);
        const large = await largePicture(page, 1600, 800);
        expect(large.buffer.length).toBeGreaterThan(1024 * 1024);
        await page.getByTestId("card-image-file").setInputFiles(large);
        const preview = page.getByTestId("card-image-preview");
        await expect(preview).toBeVisible();
        await expect(preview).toHaveJSProperty("naturalWidth", 512);
        await expect(preview).toHaveJSProperty("naturalHeight", 256);
        const stored = (await preview.getAttribute("src"))!.split(",")[1];
        expect(Buffer.from(stored, "base64").length).toBeLessThanOrEqual(150 * 1024);

        await page.getByTestId("card-image-remove").click();
        await page.getByTestId("card-image-file").setInputFiles({
            ...large,
            buffer: Buffer.from("not a picture"),
        });
        await expect(page.getByTestId("card-image-error")).toHaveRole("alert");
        await expect(preview).toHaveCount(0);
    });

    test("TC-0446: an uploaded picture survives export and import", async ({page}) => {
        // Nobody can answer the browser's save dialog here.
        await page.addInitScript(() =>
            Object.defineProperty(window, "showSaveFilePicker", {value: undefined}),
        );
        await openCardEditor(page);
        for (const [i, word] of ["un", "deux", "trois", "quatre"].entries()) {
            if (i === 0) {
                await page.getByTestId("card-image-file").setInputFiles(await largePicture(page, 64, 32));
                await expect(page.getByTestId("card-image-preview")).toBeVisible();
            }
            await page.getByTestId("card-front-input").fill(word);
            await page.getByTestId("card-back-input").fill(`${i + 1}`);
            await page.getByTestId("card-add-button").click();
        }
        await page.getByTestId("create-lesson-next").click();
        await page.getByTestId("exercise-count-slider").fill("8");
        await page.getByTestId("exercise-generate").click();
        await page.getByTestId("create-lesson-next").click();
        await page.getByTestId("create-lesson-save-local").click();
        await expect(page.getByTestId("create-lesson-saved")).toBeVisible();

        const exported = async (entry: number) => {
            await page.goto("/content?tab=import");
            const [download] = await Promise.all([
                page.waitForEvent("download"),
                page.getByTestId(/^my-lesson-.*-export$/).nth(entry).click(),
            ]);
            return readFileSync(await download.path());
        };
        const pictures = (file: Buffer) =>
            JSON.parse(file.toString("utf-8")).cards.map((card: {image?: string}) => card.image);
        const first = await exported(0);
        expect(pictures(first)[0]).toMatch(/^data:image\//);

        await page.getByTestId("content-import-lesson").click();
        await page.getByTestId("import-lesson-file").setInputFiles({
            name: "lesson.json",
            mimeType: "application/json",
            buffer: first,
        });
        await page.getByTestId("import-lesson-confirm").click();
        const copy = page.getByTestId("import-lesson-copy");
        await copy.or(page.getByTestId("import-lesson-close")).first().click();
        await expect(page.getByTestId(/^my-lesson-.*-export$/)).toHaveCount(2);
        for (const entry of [0, 1]) expect(pictures(await exported(entry))).toEqual(pictures(first));
    });
});
