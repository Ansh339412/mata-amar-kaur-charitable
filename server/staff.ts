import { finance } from "./transfers.ts";
import type { Settings } from "./bank.ts";
import { validCover } from "./covers.ts";
import { bodyText, limited, type Query } from "./db.ts";
import { syncKnowledgeBase } from "./knowledge.ts";
export function respond(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
function validOrigin(req: Request, env: { SITE_URL?: string }) {
  const reqOrigin = req.headers.get("Origin");
  if (!reqOrigin) return false;
  const selfOrigin = new URL(req.url).origin;
  const siteOrigin = (env.SITE_URL || "").replace(/\/$/, "");
  return reqOrigin === selfOrigin || (!!siteOrigin && reqOrigin === siteOrigin);
}
export async function staff(
  request: Request,
  email: string,
  db: Query,
  mode: string,
  env: Settings & { SITE_URL?: string } = {},
) {
  const [person] = await db(
    "select email from trust_manager where email=$1 and enabled",
    [email],
  );
  if (!person) return respond({ error: "Staff access required." }, 403);
  const params = new URL(request.url).searchParams,
    op = params.get("op");
  if (op === "finance") return finance(request, db, email, mode, env);
  if (op === "session" && request.method === "GET") {
    await db("insert into staff_events(actor,action) values($1,'session')", [
      email,
    ]);
    return respond({ email, mode });
  }
  const bad = () => respond({ error: "Check the fields and try again." }, 400);
  const page = Number(params.get("page") || 0),
    q = (params.get("q") || "").trim();
  if (!Number.isInteger(page) || page < 0 || page > 10000 || q.length > 100)
    return bad();
  if (op === "traffic" && request.method === "GET") {
    const days = Number(params.get("days") || 30);
    if (![7, 30, 90].includes(days)) return bad();
    const [traffic] = await db(
      `with period as (select * from page_visits where day>=(now() at time zone 'Asia/Kolkata')::date-($1::int-1)),
    byday as (select day,count(distinct visitor) as visitors,sum(views) as views from period group by day),
    pages as (select page,sum(views) as views,count(distinct visitor) as visitors from period group by page)
    select count(distinct visitor) as visitors,coalesce(sum(views),0) as views,
    coalesce((select json_agg(d order by day desc) from byday d),'[]') as daily,
    coalesce((select json_agg(p order by views desc) from pages p),'[]') as pages from period`,
      [days],
    );
    return respond({ traffic });
  }
  if (op === "articles" && request.method === "GET") {
    const id = params.get("id");
    if (id) {
      if (!/^\d{1,16}$/.test(id)) return bad();
      const [post] = await db("select * from trust_articles where id=$1", [id]);
      return post
        ? respond({ post })
        : respond({ error: "Post unavailable." }, 404);
    }
    const rows = await db(
      "select id,title,topic,kind,slug,published_at,revision from trust_articles where strpos(lower(title||' '||topic||' '||kind),lower($1))>0 order by updated_at desc,id desc limit 16 offset $2",
      [q, page * 15],
    );
    return respond({ rows: rows.slice(0, 15), more: rows.length > 15 });
  }
  if (op === "delete" && request.method === "POST") {
    if (
      !validOrigin(request, env) ||
      request.headers
        .get("content-type")
        ?.split(";")[0]
        ?.trim()
        .toLowerCase() !== "application/json"
    )
      return respond({ error: "Invalid origin or format." }, 403);
    const rawDel = await bodyText(request, 4096);
    if (!rawDel) return bad();
    let delBody;
    try {
      delBody = JSON.parse(rawDel);
    } catch {
      return bad();
    }
    const id = String(delBody?.id || "");
    if (!/^\d{1,16}$/.test(id)) return bad();
    const [deleted] = await db(
      "with deleted as (delete from trust_articles where id=$1 returning id,title,revision), log as (insert into changes(actor,article,revision,action) select $2,id,revision,'deleted' from deleted) select * from deleted",
      [id, email],
    );
    if (deleted) {
      await syncKnowledgeBase(db, "content_change").catch(() => {});
      return respond({ ok: true });
    }
    return respond({ error: "Post unavailable." }, 404);
  }
  if (op !== "save" || request.method !== "POST")
    return respond({ error: "Access denied." }, 403);
  if (
    !validOrigin(request, env) ||
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
      "application/json"
  )
    return respond({ error: "Invalid origin or format." }, 403);
  if (await limited(db, "publish:" + email, 100))
    return respond({ error: "Please wait before saving again." }, 429);
  const raw = await bodyText(request, 960000);
  if (!raw) return bad();
  let x;
  try {
    x = JSON.parse(raw);
  } catch {
    return bad();
  }
  if (
    !x ||
    !["blog", "news"].includes(x.kind) ||
    !["schools", "students", "trees", "relief"].includes(x.image) ||
    typeof x.slug !== "string" ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.slug) ||
    x.slug.length > 100
  )
    return bad();
  for (const [k, n] of Object.entries({
    title: 180,
    topic: 70,
    summary: 450,
    body: 60000,
  }))
    if (typeof x[k] !== "string" || !x[k].trim() || x[k].length > n)
      return bad();
  if (
    x.published_at !== null &&
    (typeof x.published_at !== "string" ||
      !Number.isFinite(Date.parse(x.published_at)))
  )
    return bad();
  if (
    x.cover != null &&
    (!validCover(x.cover) ||
      typeof x.alt !== "string" ||
      !x.alt.trim() ||
      x.alt.length > 180)
  )
    return respond(
      { error: "Choose a valid compressed cover and describe it." },
      400,
    );
  const values = [
    x.kind,
    x.slug,
    x.title.trim(),
    x.topic.trim(),
    x.summary.trim(),
    x.body.trim(),
    x.image,
    x.published_at,
    email,
    x.cover ?? null,
    x.cover ? x.alt.trim() : null,
  ];
  const update = !!x.id;
  if (update) {
    if (!/^\d{1,16}$/.test(String(x.id)) || !Number.isInteger(x.revision))
      return bad();
    values.push(x.id, x.revision);
  }
  const change = update
    ? "update trust_articles set cover=$10,alt=$11,title=$3,topic=$4,summary=$5,body=$6,image=$7,published_at=$8,updated_at=now(),revision=revision+1 where kind=$1 and slug=$2 and id=$12 and revision=$13"
    : "insert into trust_articles(kind,slug,title,topic,summary,body,image,published_at,cover,alt) values($1,$2,$3,$4,$5,$6,$7,$8,$10,$11) on conflict(kind,slug) do nothing";
  const [post] = await db(
    "with saved as (" +
      change +
      " returning *), log as (insert into changes(actor,article,revision,action) select $9,id,revision,case when published_at is null then 'draft' when published_at>now() then 'scheduled' else 'published' end from saved) select * from saved",
    values,
  );
  if (post) {
    await syncKnowledgeBase(db, "content_change").catch(() => {});
    return respond({ post });
  }
  return respond(
    {
      error: update
        ? "This post changed in another session. Copy your edits and reopen the latest version."
        : "This URL already exists. Choose another slug.",
    },
    409,
  );
}
