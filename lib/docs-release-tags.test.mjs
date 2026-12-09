import { expect, test } from "vitest";
import { docsReleaseTags } from "./docs-release-tags.mjs";

test("poll all newly published stable and prerelease tags in order", () => {
  const releases = [
    { tag_name: "stable", published_at: "2026-06-02T00:00:00Z" },
    { tag_name: "old", published_at: "2026-05-29T10:00:00Z" },
    { tag_name: "draft", draft: true, published_at: "2026-06-04T00:00:00Z" },
    {
      tag_name: "next-beta",
      prerelease: true,
      published_at: "2026-06-03T00:00:00Z",
    },
  ];
  expect(docsReleaseTags(releases, "2026-06-02T00:00:00Z")).toEqual([
    "stable",
    "next-beta",
  ]);
  expect(docsReleaseTags(releases, "2026-06-05T00:00:00Z")).toEqual([]);
  expect(docsReleaseTags(releases)).toEqual(["next-beta"]);
  expect(docsReleaseTags([])).toEqual([]);
});
