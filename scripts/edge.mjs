import assert from "node:assert/strict";
import fs from "node:fs";
import worker from "../.wrangler/verified/index.js";
const origin = "https://preview.example.org";
const env = {
  SITE_URL: origin,
  RELEASE_STAGE: "preview",
  ASSETS: {
    async fetch(req) {
      const path = new URL(req.url || req).pathname;
      const file = "dist" + path + (path.endsWith("/") ? "index.html" : "");
      return fs.existsSync(file) && fs.statSync(file).isFile()
        ? new Response(fs.readFileSync(file))
        : new Response("missing", { status: 404 });
    },
  },
};
const ctx = { waitUntil() {}, passThroughOnException() {} };
for (const [path, code] of Object.entries({
  "/manage/": 401,
  "/manage/api?op=finance": 401,
  "/manage/api?op=session": 401,
  "/api/bank": 200,
  "/api/transfer": 405,
  "/api/receipt": 404,
  "/robots.txt": 200,
  "/api/health": 503,
  "/api/cover": 404,
  "/api/articles?kind=bogus": 400,
  "/api/unknown": 404,
  "/news/": 200,
  "/blog/": 200,
})) {
  const res = await worker.fetch(new Request(origin + path), env, ctx);
  console.log(path, res.status);
  assert.equal(res.status, code, path);
  assert.match(res.headers.get("x-robots-tag") || "", /noindex/);
  if (path.startsWith("/manage/"))
    assert.match(res.headers.get("Cache-Control"), /no-store/);
  if (path === "/api/bank") assert.equal((await res.json()).details, null);
  if (path === "/robots.txt") assert.match(await res.text(), /Disallow: \/\n/);
}
assert.equal(
  (
    await worker.fetch(
      new Request("https://wrong.example.org/api/bank"),
      env,
      ctx,
    )
  ).status,
  403,
);
