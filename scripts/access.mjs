import assert from "node:assert/strict";
import { generateKeyPair, SignJWT, exportJWK } from "jose";
import { identity } from "../server/identity.ts";
import { handle } from "../functions/api/[action].ts";
import { bank } from "../server/bank.ts";
import { onRequest as staff } from "../functions/manage/api.ts";
import { spawnSync } from "node:child_process";
const origin = "https://example.org";
const env = {
  SITE_URL: origin,
  RELEASE_STAGE: "preview",
  ACCESS_ISSUER: "https://example.cloudflareaccess.com",
  ACCESS_AUD: "test",
};
const { publicKey, privateKey } = await generateKeyPair("RS256");
const pub = await exportJWK(publicKey);
globalThis.fetch = async () =>
  Response.json({ keys: [{ ...pub, kid: "temporary", alg: "RS256" }] });
const sign = async (exp, aud = "test") =>
  new SignJWT({ email: "person@example.org" })
    .setProtectedHeader({ alg: "RS256", kid: "temporary" })
    .setSubject("local")
    .setIssuer(env.ACCESS_ISSUER)
    .setAudience(aud)
    .setExpirationTime(exp)
    .sign(privateKey);
const req = (t) =>
  new Request(origin + "/manage/api?op=session", {
    headers: { "Cf-Access-Jwt-Assertion": t },
  });
const valid = await sign("1m");
assert.equal(await identity(env, req(valid)), "person@example.org");
for (const t of [await sign(1), await sign("1m", "wrong"), "malformed"])
  assert.equal((await identity(env, req(t))).status, 401);
assert.equal((await staff({ request: req(valid), env })).status, 503);
assert.equal(bank({ BANK_APPROVED: "yes", BANK_PUBLIC_JSON: "{}" }), null);
const request = new Request(origin + "/api/transfer", {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: "{}",
});
const res = await handle(request, "transfer", env, () => {
  throw Error("internal database error");
});
assert.equal(res.status, 503);
assert.ok(!(await res.text()).includes("internal"));
for (const [extra, expected] of [
  [{}, 1],
  [{ PREVIEW_PROTECTED: "yes" }, 0],
  [{ RELEASE_STAGE: "production" }, 1],
  [{ RELEASE_STAGE: "production", RELEASE_APPROVED: "yes" }, 1],
  [{ VITE_TOKEN: "blocked", PREVIEW_PROTECTED: "yes" }, 1],
]) {
  assert.equal(
    spawnSync(process.execPath, ["scripts/preflight.mjs"], {
      env: { SITE_URL: origin, RELEASE_STAGE: "preview", ...extra },
    }).status,
    expected,
  );
}
console.log(
  "Passed offline Access assertions, expiry, audience, missing settings, failure redaction and release guards",
);
