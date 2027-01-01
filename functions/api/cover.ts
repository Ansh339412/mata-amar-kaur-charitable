import { database } from "../../server/db.ts";
export const onRequestGet: PagesFunction<{ DATABASE_URL: string }> = async ({
  env,
  request,
}) => {
  const p = new URL(request.url).searchParams;
  const id = p.get("id"),
    rev = p.get("v");
  if (!id || !rev || !/^\d{1,16}$/.test(id) || !/^\d{1,9}$/.test(rev))
    return new Response(null, { status: 404 });
  const [row] = await database(env.DATABASE_URL)(
    "select cover from public_articles where id=$1 and revision=$2 and published_at<=now() and cover is not null",
    [id, rev],
  );
  if (!row) return new Response(null, { status: 404 });
  return new Response(
    Uint8Array.from(atob(row.cover.slice(23)), (c) => c.charCodeAt(0)),
    {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    },
  );
};
