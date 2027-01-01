import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const env = {
  RELEASE_STAGE: "preview",
  PREVIEW_PROTECTED: "yes",
  SITE_URL: "https://staging.example.org",
};
for (const [stage, code] of [
  [env, 0],
  [{ ...env, PREVIEW_PROTECTED: "" }, 1],
  [{ ...env, SITE_URL: "http://example.org" }, 1],
  [{ ...env, RELEASE_STAGE: "production" }, 1],
]) {
  assert.equal(
    spawnSync(process.execPath, ["scripts/preflight.mjs"], { env: stage })
      .status,
    code,
  );
}
console.log("Preview guard checks passed locally. No remote actions.");
