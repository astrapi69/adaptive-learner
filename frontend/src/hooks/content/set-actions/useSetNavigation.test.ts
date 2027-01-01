/** Where "Edit" of an own set leads. */

import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { ContentSetEntry } from "../../../storage/types";
import { useSetNavigation } from "./useSetNavigation";

it.each([
  ["a set from an analysis", "analysis", undefined, "/import/42"],
  [
    "an own set",
    "imported",
    undefined,
    "/create-lesson/edit/user-generated/analysis-42",
  ],
  [
    "one lesson of an own set",
    "imported",
    "02.json",
    "/create-lesson/edit/user-generated/analysis-42?lesson=02.json",
  ],
])("editing %s opens the right page", (_name, domain, lesson, target) => {
  const navigate = vi.fn();
  const { result } = renderHook(() => useSetNavigation({ navigate }));
  const entry = { id: "analysis-42", source: "user-generated", domain };
  result.current.handleEditUserSet(entry as ContentSetEntry, lesson);
  expect(navigate).toHaveBeenCalledWith(target);
});
