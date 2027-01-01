import { database, type Query } from "../../server/db.ts";
export async function list(
  query: Query,
  kind: string,
  slug = "",
  page = 0,
  q = "",
) {
  const rows = slug
    ? await query(
        "select id,revision,(cover is not null) as custom,alt,kind,slug,title,topic,summary,image,published_at,body from public_articles where kind=$1 and slug=$2 and published_at<=now()",
        [kind, slug],
      )
    : await query(
        "select id,revision,(cover is not null) as custom,alt,kind,slug,title,topic,summary,image,published_at from public_articles where kind=$1 and published_at<=now() and ($2='' or strpos(lower(title||' '||summary||' '||topic||' '||body),lower($2))>0) order by published_at desc,slug limit 7 offset $3",
        [kind, q, page * 6],
      );
  return { rows: rows.slice(0, 6), more: rows.length > 6 };
}
export const onRequestGet: PagesFunction<{ DATABASE_URL: string }> = async ({
  request,
  env,
}) => {
  const p = new URL(request.url).searchParams,
    kind = p.get("kind") || "",
    slug = p.get("slug") || "",
    q = (p.get("q") || "").trim(),
    page = Number(p.get("page") || 0);
  if (
    !["news", "blog"].includes(kind) ||
    slug.length > 100 ||
    q.length > 80 ||
    !Number.isInteger(page) ||
    page < 0 ||
    page > 10000
  )
    return new Response(null, { status: 400 });
  try {
    return Response.json(
      await list(database(env.DATABASE_URL), kind, slug, page, q),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: true }, { status: 503 });
  }
};
