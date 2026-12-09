import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { docsReleaseTags } from "../lib/docs-release-tags.mjs";

function api(endpoint, ...args) {
  return execFileSync("gh", ["api", endpoint, ...args], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  }).trim();
}

const requested = process.env.REQUESTED_TAG;
let tags;
if (requested) {
  tags = [requested];
} else {
  const source = "repos/bitrouter/bitrouter/releases?per_page=100";
  const rows = api(
    source,
    "--paginate",
    "--jq",
    ".[] | {tag_name, published_at, draft} | @json",
  );
  const releases = rows
    ? rows.split(/\r?\n/).map((line) => JSON.parse(line))
    : [];
  let since;
  if (process.env.GITHUB_EVENT_NAME === "schedule") {
    // Retry the entire interval after a failed run. Use creation time so releases
    // published while the previous workflow was running are considered again.
    const runs = api(
      "repos/" +
        process.env.GITHUB_REPOSITORY +
        "/actions/workflows/on-bitrouter-release.yml/runs?event=schedule&status=success&per_page=1",
    );
    since = JSON.parse(runs).workflow_runs[0]?.created_at;
  }
  tags = docsReleaseTags(releases, since);
  if (process.env.GITHUB_EVENT_NAME !== "schedule" && !tags.length)
    throw new Error("No published OSS release found");
}
appendFileSync(
  process.env.GITHUB_OUTPUT,
  "tags=" + JSON.stringify(tags) + "\n",
);
