export const onRequest: PagesFunction<{
  SITE_URL: string;
  RELEASE_STAGE: string;
}> = async ({ request, env, next }) => {
  const url = new URL(request.url);
  const staff = url.pathname.startsWith("/manage");
  const api =
    url.pathname.startsWith("/api/") || url.pathname === "/manage/api";
  let response: Response;
  try {
    if (
      url.origin !== env.SITE_URL ||
      !["preview", "production"].includes(env.RELEASE_STAGE)
    )
      response = new Response("Unavailable", { status: 403 });
    else response = await next();
  } catch {
    response = Response.json(
      { error: "Service unavailable." },
      { status: 503 },
    );
  }
  const out = new Response(response.body, response);
  const h = out.headers;
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "no-referrer");
  h.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  h.set("X-Frame-Options", "DENY");
  if (staff || api || env.RELEASE_STAGE !== "production")
    h.set("X-Robots-Tag", "noindex, nofollow");
  if (staff || api || !out.ok) h.set("Cache-Control", "private, no-store");
  h.set(
    "Content-Security-Policy",
    api
      ? "default-src 'none'; frame-ancestors 'none'; sandbox"
      : "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://*.neon.tech wss://*.neon.tech; frame-src https://www.google.com https://maps.google.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  );
  return out;
};
