export const onRequestGet: PagesFunction<{
  SITE_URL: string;
  RELEASE_STAGE: string;
}> = ({ env }) =>
  new Response(
    env.RELEASE_STAGE === "production" && env.SITE_URL
      ? "User-agent: *\nDisallow: /manage\nDisallow: /api/\nSitemap: " +
          env.SITE_URL +
          "/sitemap.xml\n"
      : "User-agent: *\nDisallow: /\n",
  );
