/**
 * Build provenance regression (#66).
 *
 * GitHub Pages runs the Dexie build with no backend, so the About panel
 * gets its Build hash + Build date from Vite-injected literals rather
 * than a server-side `git rev-parse`. This pins two things:
 *   1. The deploy workflow exports VITE_BUILD_HASH / VITE_BUILD_DATE so
 *      a deployed build is never "unknown".
 *   2. The Dexie system info wires those literals through instead of a
 *      hardcoded "unknown".
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";

import { dexieStorage } from "./dexie-storage";

interface WorkflowStep {
  run?: string;
  env?: Record<string, string>;
}

/**
 * What a deploy workflow really hands to the build: the variables its steps
 * write to ``$GITHUB_ENV`` (comment lines in the script do not count) and
 * the environment of the step that runs the build.
 */
function buildMetadata(workflowFile: string) {
  const workflow = parseYaml(
    readFileSync(
      resolve(process.cwd(), "../.github/workflows", workflowFile),
      "utf-8",
    ),
  ) as { jobs: Record<string, { steps?: WorkflowStep[] }> };
  const steps = Object.values(workflow.jobs).flatMap((job) => job.steps ?? []);
  const written = Object.fromEntries(
    steps
      .flatMap((step) => (step.run ?? "").split("\n"))
      .flatMap((line) => [
        ...line.matchAll(/^\s*echo "(\w+)=(.*)" >> "\$GITHUB_ENV"/g),
      ])
      .map(([, name, value]) => [name, value]),
  );
  const builds = steps.filter((step) => step.run?.includes("bun run build"));
  expect(builds, `build steps in ${workflowFile}`).toHaveLength(1);
  return { written, buildEnv: builds[0].env ?? {} };
}

const VARIABLES = [
  "VITE_BUILD_HASH",
  "VITE_BUILD_DATE",
  "VITE_BUILD_BRANCH",
  "VITE_BUILD_STRANG",
];

describe("build provenance (#66)", () => {
  // Production is the stable Haupt strand; preview is Latest (#1172).
  it.each([
    ["deploy-gh-pages.yml", "haupt"],
    ["deploy-preview.yml", "latest"],
  ])("%s hands the build its metadata, strand %s", (file, strand) => {
    const { written, buildEnv } = buildMetadata(file);
    for (const name of VARIABLES) {
      expect(written[name], `${name} is computed`).toBeTruthy();
      expect(buildEnv[name], `${name} reaches the build`).toBe(
        `\${{ env.${name} }}`,
      );
    }
    expect(written.VITE_BUILD_HASH).toBe("$(git rev-parse --short HEAD)");
    expect(written.VITE_BUILD_STRANG).toBe(strand);
  });

  it("Dexie system info reads the injected build literals, not a hardcoded 'unknown'", async () => {
    const info = await dexieStorage.system.info();
    expect(info.app.build_hash).toBe(__BUILD_HASH__);
    expect(info.app.build_date).toBe(__BUILD_DATE__);
  });
});
