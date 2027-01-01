/**
 * A connected repository without a search index shows its sets in Discover
 * (#2562, #4357 wave 5). Dexie build, no backend; the test serves every
 * repository.
 */

import { expect, test } from "@playwright/test";

import { by } from "../helpers/game-lesson";
import {
  connectSource,
  freeText,
  serveSet,
  SET_ID,
  SET_TITLE,
} from "../helpers/versioned-set";

const OFFICIAL = JSON.stringify({
  schema_version: "1.9",
  sets: [
    {
      id: "official",
      name: "Official",
      description: "",
      source_language: "de",
      target_language: "fr",
      level: "A1",
      domain: "language",
      lesson_count: 1,
      card_count: 1,
      review_status: "authored",
      ai_validated: true,
    },
  ],
});

test("TC-0576: the sets of an own repository without search-index.json are in Discover, with a filter by source", async ({
  page,
}) => {
  await page.route("**/raw.githubusercontent.com/**", (route) =>
    route
      .request()
      .url()
      .endsWith("adaptive-learner-content/main/search-index.json")
      ? route.fulfill({ body: OFFICIAL })
      : route.fulfill({ status: 404, body: "" }),
  );
  await serveSet(page, {
    version: "1.0.0",
    exercises: [freeText("a", "hallo", "bonjour")],
  });
  await connectSource(page);
  await page.goto("/content?tab=discover");
  const own = by(page, `discover-card-${SET_ID}`);
  const official = by(page, "discover-card-official");
  await expect(own).toContainText(SET_TITLE);
  await expect(official).toBeVisible();
  await by(page, "discover-search-filter-filter-btn").click();
  await expect(by(page, "discover-filters-source")).toBeVisible();
});
