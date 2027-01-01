import assert from "node:assert/strict";
const e = process.env,
  stage = e.RELEASE_STAGE;
const allowedVite = new Set([
  "VITE_NEON_AUTH_URL",
  "VITE_NEON_REALTIME_URL",
  "VITE_NEON_FUNCTION_URL",
]);
if (
  Object.keys(e).some(
    (k) =>
      k.startsWith("VITE_") &&
      !allowedVite.has(k) &&
      !k.startsWith("VITE_VERCEL_"),
  )
)
  throw Error("Unexpected public build variable");
if (!stage && !e.CF_PAGES) {
  console.log("Local build. No indexing.");
  process.exit(0);
}
assert.ok(["preview", "production"].includes(stage), "Set RELEASE_STAGE");
assert.ok(
  /^https:\/\/[a-z0-9.-]+$/.test(e.SITE_URL || "") &&
    new URL(e.SITE_URL).origin === e.SITE_URL,
  "Set an exact HTTPS origin",
);
const prod = stage === "production";
if (prod) {
  assert.ok(
    !new URL(e.SITE_URL).hostname.endsWith(".pages.dev"),
    "Verify the canonical domain",
  );
  assert.equal(
    e.RELEASE_APPROVED,
    "yes",
    "Production is blocked pending release approval",
  );
}
if (!prod)
  assert.equal(
    e.PREVIEW_PROTECTED,
    "yes",
    "Confirm preview protection before building hosted staging",
  );
if (prod)
  assert.equal(
    e.CONTENT_APPROVED,
    "yes",
    "Approve public content before release",
  );
