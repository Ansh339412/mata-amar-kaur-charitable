import { PGlite } from "@electric-sql/pglite";
import { staff } from "../server/staff.ts";
import { onRequest as auth } from "../functions/manage/api.ts";
import { list } from "../functions/api/articles.ts";
import { handle } from "../functions/api/[action].ts";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
await pg.exec(readFileSync("postgres/schema.sql", "utf8"));
await pg.exec(readFileSync("postgres/009.sql", "utf8"));
await pg.exec(readFileSync("postgres/010.sql", "utf8"));
await pg.exec("create role dhanoa_app;create role dhanoa_staff;");
await pg.exec(readFileSync("postgres/access.sql", "utf8"));
await pg.exec(readFileSync("postgres/seed.sql", "utf8"));
const db = async (q, a = []) => (await pg.query(q, a)).rows;
const one = async (q) => (await db(q))[0];
const origin = "https://example.org";
const env = {
  SITE_URL: origin,
  RELEASE_STAGE: "preview",
  MAIL_FROM: "test@example.org",
  RESEND_API_KEY: "fixture",
};
let emailBody;
globalThis.fetch = async (url, opt) => {
  assert.ok(url.endsWith("/emails"));
  emailBody = JSON.parse(opt.body);
  return Response.json({ id: "test" });
};
async function check(action, data, status = 200) {
  const request = new Request(origin + "/api/" + action, {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  const r = await handle(request, action, env, db);
  assert.equal(r.status, status, action + " " + (await r.clone().text()));
  return r.json();
}
const email = "person@example.org";
await check("contact", { email }, 400);
await check("contact", { email, name: "A", message: "Test" });
assert.equal((await one("SELECT count(*) n FROM messages")).n, 1);
await check("subscribe", { email });
const token = emailBody.text.split("token=")[1].split("\n")[0];
await check("confirm", { token });
assert.equal((await one("SELECT active FROM readers")).active, 1);
await check("unsubscribe", { token });
await check("confirm", { token }, 404);
await db("insert into trust_manager(email) values('manager@example.org')");
const call = async (who, op, body, from = origin) => {
  const r = await staff(
    new Request(origin + "/manage/api?op=" + op, {
      method: body ? "POST" : "GET",
      headers: { Origin: from, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }),
    who,
    db,
    "preview",
    env,
  );
  return [r.status, await r.json()];
};
assert.equal(
  (await auth({ request: new Request(origin), env: {} })).status,
  401,
);
await assert.rejects(
  db("insert into trust_manager(email) values('other@example.org')"),
);
for (const op of ["session", "finance", "articles", "traffic", "save"])
  assert.equal((await call("other@example.org", op, {}))[0], 403);
assert.equal((await call("manager@example.org", "session"))[0], 200);
assert.equal((await call("manager@example.org", "articles"))[0], 200);
assert.equal((await call("manager@example.org", "invalid", {}))[0], 403);
await db("update trust_manager set enabled=false");
assert.equal((await call("manager@example.org", "session"))[0], 403);
await db("update trust_manager set enabled=true");
assert.equal(
  (await call("manager@example.org", "save", {}, "https://invalid.example"))[0],
  403,
);
const x = {
  title: "New article",
  topic: "Trees",
  kind: "blog",
  slug: "new-post",
  summary: "Short version",
  body: "Two lines\nSecond line",
  image: "trees",
  published_at: null,
};
const [code, { post }] = await call("manager@example.org", "save", x);
assert.equal(code, 200);
assert.equal((await list(db, "blog", x.slug)).rows.length, 0);
assert.equal((await call("manager@example.org", "save", x))[0], 409);
const [, scheduled] = await call("manager@example.org", "save", {
  ...post,
  published_at: "2099-01-01T12:00:00Z",
});
assert.equal((await list(db, "blog", x.slug)).rows.length, 0);
assert.equal((await call("manager@example.org", "save", post))[0], 409);
const [, published] = await call("manager@example.org", "save", {
  ...scheduled.post,
  published_at: "2024-01-01T12:00:00Z",
});
assert.equal((await list(db, "blog", x.slug)).rows[0].title, x.title);
assert.equal((await list(db, "blog", "", 0, "Second line")).rows.length, 1);
assert.equal(
  (
    await call("manager@example.org", "save", {
      ...published.post,
      published_at: null,
    })
  )[0],
  200,
);
assert.equal((await list(db, "blog", x.slug)).rows.length, 0);
assert.equal(Number((await one("select count(*) n from changes")).n), 4);
for (let i = 1; i <= 13; i++) await check("contact", { email }, 400);
await check("contact", { email }, 429);
const mgr = "manager@example.org";
const sql = (f) => pg.exec(readFileSync("postgres/" + f + ".sql", "utf8"));
await pg.exec("set role dhanoa_app");
for (const q of [
  "select * from transfers",
  "select * from transfer_history",
  "select * from trust_articles",
  "select * from messages",
  "select * from trust_manager",
  "select * from gifts",
  "delete from changes",
])
  await assert.rejects(db(q));
const gift = {
  reference: "TRIAL-ABC123",
  amount: "1200.50",
  purpose: "Student assistance",
  sent: "2025-01-01",
  donor: "Example",
  email,
  consent: true,
};
await check("transfer", gift, 503);
env.BANK_PUBLIC_JSON = JSON.stringify({
  holder: "SYNTHETIC",
  bank: "LOCAL TEST",
  number: "0".repeat(10),
  ifsc: "TEST0" + "X".repeat(6),
  branch: "Test",
  contact: "Simulated",
  instructions: "No transfer",
});
env.BANK_APPROVED = "yes";
await check("transfer", gift, 503);
env.REFERENCE_FORM = "yes";
await check("transfer", { ...gift, status: "verified" }, 400);
await check("transfer", { ...gift, amount: "-1" }, 400);
await check("transfer", { ...gift, consent: false }, 400);
const answer = await check("transfer", gift, 202);
assert.deepEqual(
  await check("transfer", { ...gift, reference: "trial abc123" }, 202),
  answer,
);
await check("transfer", { ...gift, reference: "TRIALABC124" }, 202);
await check("transfer", gift, 429);
const visit = { consent: true, page: "Home", visitor: crypto.randomUUID() };
await check("visit", { ...visit, consent: false }, 400);
await check("visit", visit);
await check("visit", visit);
await pg.exec("reset role;set role dhanoa_staff");
assert.equal(Number((await call(mgr, "traffic"))[1].traffic.visitors), 1);
for (const q of [
  "update transfers set status='verified'",
  "delete from transfer_history",
  "update trust_manager set enabled=true",
  "select * from gifts",
])
  await assert.rejects(db(q));
const api = async (action, body = {}, code = 200) => {
  const [status, data] = await call(mgr, "finance", { action, ...body });
  assert.equal(status, code, JSON.stringify(data));
  return data;
};
const report = await api("list");
assert.equal(
  (await api("list", { q: "trial-abc123", days: 30 })).rows.length,
  1,
);
await api("list", { filter: "unrelated" }, 400);
await api("detail", { id: crypto.randomUUID() }, 404);

assert.equal(report.rows.length, 2);
assert.equal(Number(report.total), 0);
assert.ok(!JSON.stringify(report).includes(email));
const id = report.rows.find((r) => r.suffix === "C123").id,
  other = report.rows.find((r) => r.id !== id).id;
const cmd = { id, confirm: true };
assert.equal(
  (
    await call(
      mgr,
      "finance",
      { action: "detail", id },
      "https://wrong.example.org",
    )
  )[0],
  403,
);
assert.equal(
  (await call("other@example.org", "finance", { action: "verify", ...cmd }))[0],
  403,
);
await api("receipt", cmd, 404);
await api("issue", cmd, 403);
env.RECEIPTS_APPROVED = "yes";
env.RECEIPT_TEXT = "Sample only";
await api("issue", cmd, 409);
const match = {
  ...cmd,
  reference: gift.reference,
  amount: gift.amount,
  credited: gift.sent,
};
await api("verify", { ...match, confirm: false }, 400);
await api("verify", { ...match, amount: "1" }, 409);
await api("verify", { ...match, reference: "WRONG123" }, 409);
await pg.exec(
  "reset role;update trust_manager set enabled=false;set role dhanoa_staff",
);
await api("verify", match, 403);
await pg.exec(
  "reset role;update trust_manager set enabled=true;set role dhanoa_staff",
);
await api("verify", match);
await api("verify", match, 409);
await api("reject", { ...cmd, reason: "Not accepted" }, 409);
await api("reject", { id: other, confirm: true, reason: "" }, 400);
await api("reject", { id: other, confirm: true, reason: "No matching credit" });
await api("issue", { id: other, confirm: true }, 409);
await api("receipt", cmd, 404);
await api("issue", cmd);
await api("issue", cmd, 409);
const { receipt } = await api("receipt", cmd);
assert.ok(receipt.number.startsWith("SAMPLE-"));
assert.ok(!receipt.email);
assert.equal((await api("detail", cmd)).row.status, "issued");
assert.equal(Number((await api("list")).total), 120050);
assert.equal((await api("list", { filter: "rejected" })).rows.length, 1);
assert.ok((await api("activity")).rows.some((r) => r.action === "issue"));
assert.equal(
  (
    await call(mgr, "save", {
      ...x,
      slug: "invalid",
      cover: "data:image/jpeg;base64,abcd",
      alt: "x",
    })
  )[0],
  400,
);
if (process.env.COVER_FIXTURE) {
  const cover = readFileSync(process.env.COVER_FIXTURE, "utf8");
  assert.equal(
    (
      await call(mgr, "save", {
        ...x,
        slug: "with-cover",
        cover,
        alt: "Classroom",
      })
    )[0],
    200,
  );
}
await pg.exec("reset role");
const history = (
  await db(
    "select action from transfer_history where transfer_id=$1 order by seq",
    [id],
  )
).map((row) => row.action);
assert.deepEqual(
  history.filter((a) =>
    ["submitted", "verify", "issue", "receipt opened"].includes(a),
  ),
  ["submitted", "verify", "issue", "receipt opened"],
);
await sql("010-rollback");
await sql("010");
await sql("access");
await sql("maintenance");
assert.equal((await one("select count(*) n from transfers")).n, 2);
await pg.close();
console.log(
  "Passed PostgreSQL migration and rollback, restricted logins, access, transfers, audit, receipts, traffic, content, contact and newsletter",
);
