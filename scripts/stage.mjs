import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
assert.equal(process.env.RELEASE_STAGE, "preview");
assert.equal(process.env.PREVIEW_PROTECTED, "yes");
assert.ok(
  /^[a-z0-9][a-z0-9-]+$/.test(process.env.PAGES_PROJECT || ""),
  "Choose an authorised staging project",
);
execFileSync(
  "wrangler",
  [
    "pages",
    "deploy",
    "dist",
    "--branch",
    "staging",
    "--project-name",
    process.env.PAGES_PROJECT,
  ],
  { stdio: "inherit" },
);
