import { database } from "./db.ts";
import { list } from "../functions/api/articles.ts";
type Env = { SITE_URL: string; DATABASE_URL: string; ASSETS: Fetcher };
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const article: PagesFunction<Env> = async ({
  env,
  request,
  params,
  next,
}) => {
  const slug = String(params.slug || "");
  if (!slug) return next();
  const u = new URL(request.url),
    kind = u.pathname.split("/")[1];
  const missing = () =>
    new Response("Article not found.", {
      status: 404,
      headers: { "X-Robots-Tag": "noindex" },
    });
  if (!/^[a-z0-9-]{1,100}$/.test(slug) || !["news", "blog"].includes(kind))
    return missing();
  try {
    const { rows } = await list(database(env.DATABASE_URL), kind, slug);
    if (!rows.length) return missing();
    const r = rows[0],
      asset = await env.ASSETS.fetch(new URL("/" + kind + "/", request.url)),
      html = await asset.text();
    if (!asset.ok || !html.includes("<main ")) throw Error();
    const title = escape(r.title) + " | Mata Amar Kaur Charitable Society",
      desc = escape(r.summary),
      url = env.SITE_URL + "/" + kind + "/" + slug;
    const body =
      '<article class="wrap reading"><h1>' +
      escape(r.title) +
      "</h1><p>" +
      escape(r.summary) +
      "</p>" +
      r.body
        .split(/\n+/)
        .map((s: string) => "<p>" + escape(s) + "</p>")
        .join("") +
      "</article>";
    const content = html
      .replace(/<title>.*?<\/title>/, () => "<title>" + title + "</title>")
      .replace(
        /<meta (name="description"|property="og:[^"]+") [^>]*>|<link rel="canonical"[^>]*>/g,
        "",
      )
      .replace(
        "</head>",
        () =>
          '<meta name="description" content="' +
          desc +
          '"><meta property="og:title" content="' +
          title +
          '"><meta property="og:description" content="' +
          desc +
          '"><meta property="og:type" content="article"><meta property="og:image" content="' +
          escape(env.SITE_URL) +
          "/" +
          (r.custom
            ? "api/cover?id=" + r.id + "&amp;v=" + r.revision
            : escape(r.image) + ".webp") +
          '"><link rel="canonical" href="' +
          escape(url) +
          '"></head>',
      )
      .replace(
        /<main ([^>]+)>[\s\S]*?<\/main>/,
        (_, attrs) => "<main " + attrs + ">" + body + "</main>",
      );
    const headers = new Headers(asset.headers);
    for (const k of [
      "content-length",
      "content-encoding",
      "etag",
      "last-modified",
    ])
      headers.delete(k);
    headers.set("cache-control", "no-store");
    return new Response(content, { headers });
  } catch {
    return new Response("Article temporarily unavailable.", { status: 503 });
  }
};
export const sitemap: PagesFunction<Env> = async ({ env, request }) => {
  try {
    if (!env.SITE_URL) throw Error();
    const paths = await (
      await env.ASSETS.fetch(new URL("/routes.json", request.url))
    ).json<string[]>();
    const posts = await database(env.DATABASE_URL)(
      "select kind,slug from public_articles where published_at<=now()",
    );
    const links = [...paths, ...posts.map((p) => "/" + p.kind + "/" + p.slug)];
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        links
          .map((p) => "<url><loc>" + escape(env.SITE_URL + p) + "</loc></url>")
          .join("") +
        "</urlset>",
      {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=120",
        },
      },
    );
  } catch {
    return new Response("Sitemap unavailable", { status: 503 });
  }
};
