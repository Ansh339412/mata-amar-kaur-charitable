import { bodyText, limited, type Query } from "./db.ts";
import { wording, reference, dateOK, paise, type Settings } from "./bank.ts";
const reply = (result: object, status = 200) =>
  Response.json(result, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function validOrigin(req: Request, env: { SITE_URL?: string }) {
  const reqOrigin = req.headers.get("Origin");
  if (!reqOrigin) return false;
  const selfOrigin = new URL(req.url).origin;
  const siteOrigin = (env.SITE_URL || "").replace(/\/$/, "");
  return reqOrigin === selfOrigin || (!!siteOrigin && reqOrigin === siteOrigin);
}
export async function finance(
  req: Request,
  db: Query,
  actor: string,
  stage: string,
  env: Settings & { SITE_URL?: string },
) {
  if (
    req.method !== "POST" ||
    !validOrigin(req, env) ||
    req.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !==
      "application/json" ||
    !["production", "preview"].includes(stage)
  )
    return reply({ error: "Access denied." }, 403);
  const bad = () => reply({ error: "Check the fields and try again." }, 400);
  let x;
  try {
    x = JSON.parse((await bodyText(req, 4096)) || "null");
  } catch {
    return bad();
  }
  if (!x || typeof x.action !== "string") return bad();
  const { action, id } = x;
  if (await limited(db, "staff:" + actor, 360))
    return reply({ error: "Too many requests. Wait ten minutes." }, 429);
  if (action === "list" || action === "activity") {
    const { page = 0, filter = "", q = "", days = 0 } = x;
    if (
      !Number.isInteger(page) ||
      page < 0 ||
      page > 10000 ||
      !["", "pending", "verified", "issued", "rejected"].includes(filter) ||
      ![0, 7, 30, 90, 365].includes(days) ||
      typeof q !== "string" ||
      q.length > 80
    )
      return bad();
    if (action === "activity") {
      const rows = await db(
        `select action,at,actor,target from (select action,at,actor,left(transfer_id::text,8) target from transfer_history where stage=$1 union all select action,at,actor,'Post '||article::text from changes) a order by at desc limit 26 offset $2`,
        [stage, page * 25],
      );
      return reply({ rows: rows.slice(0, 25), more: rows.length > 25 });
    }
    await db(
      "insert into staff_events(actor,action) values($1,'read_ledger')",
      [actor],
    );
    const [report] = await db(
      `with base as (select id,reference,amount,purpose,created,status,receipt from transfers where stage=$1 and ($5::int=0 or created>=(((now() at time zone 'Asia/Kolkata')::date-($5::int-1))::timestamp at time zone 'Asia/Kolkata'))),
 results as (select id,amount,purpose,created,status,receipt,right(reference,4) suffix from base where ($2='' or status=$2) and ($3='' or strpos(reference,replace(replace(upper($3),' ',''),'-',''))>0 or strpos(upper(coalesce(receipt,'')||' '||purpose),upper($3))>0) order by created desc,id limit 16 offset $4)
 select count(*) filter(where status='pending') pending,count(*) filter(where status='verified') ready,count(*) filter(where status='issued') issued,coalesce(sum(amount) filter(where status in ('verified','issued')),0) total,coalesce((select json_agg(r order by created desc,id) from results r),'[]') rows from base`,
      [stage, filter, q.trim(), page * 15, days],
    );
    return reply({
      ...report,
      rows: report.rows.slice(0, 15),
      more: report.rows.length > 15,
    });
  }
  if (
    typeof id !== "string" ||
    !/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/.test(id)
  )
    return bad();
  if (action === "detail" || action === "receipt") {
    const [row] = await db(
      "select * from transfers where stage=$1 and id=$2 and ($3='detail' or status='issued')",
      [stage, id, action],
    );
    if (!row) return reply({ error: "Record unavailable." }, 404);
    await db(
      "insert into transfer_history(transfer_id,stage,actor,action) values($1,$2,$3,$4)",
      [id, stage, actor, action === "detail" ? "opened" : "receipt opened"],
    );
    const history = await db(
      "select at,actor,action from transfer_history where transfer_id=$1 and stage=$2 order by seq desc limit 30",
      [id, stage],
    );
    if (action === "receipt")
      return reply({
        receipt: {
          number: row.receipt,
          issued: row.issued,
          donor: row.donor,
          amount: row.amount,
          purpose: row.purpose,
          credited: row.credited,
          wording: row.wording,
          suffix: row.reference.slice(-4),
        },
      });
    delete row.wording;
    return reply({ row, history, canIssue: !!wording(env) });
  }
  if (!["verify", "reject", "issue"].includes(action) || x.confirm !== true)
    return bad();
  const ref = reference(x.reference),
    amount = paise(x.amount);
  let note = null;
  if (action === "verify" && (!ref || !amount || !dateOK(x.credited)))
    return bad();
  if (action === "reject") {
    if (
      typeof x.reason !== "string" ||
      x.reason.trim().length < 5 ||
      x.reason.length > 350
    )
      return bad();
    note = x.reason.trim();
  }
  if (action === "issue") {
    note = wording(env);
    if (!note)
      return reply({ error: "Receipt wording requires approval." }, 403);
  }
  const [result] = await db(
    "select public.decide_transfer($1,$2,$3,$4,$5,$6,$7,$8) ok",
    [
      actor,
      stage,
      id,
      action,
      ref,
      amount,
      action === "verify" ? x.credited : null,
      note,
    ],
  );
  return result?.ok
    ? reply({ ok: true })
    : reply(
        {
          error:
            "Bank details did not match, or this record has changed. Reopen it before continuing.",
        },
        409,
      );
}
