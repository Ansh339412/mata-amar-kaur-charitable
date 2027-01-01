import fs from "node:fs";
import { build } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const read = (f) => fs.readFileSync(f, "utf8"),
  write = (f, x) => fs.writeFileSync(f, x);
const layout = read("dist/index.html");
const title = "Mata Amar Kaur Charitable Society";
const site = process.env.SITE_URL || "";
if (
  site &&
  (!/^https:\/\/[a-z0-9.-]+$/.test(site) || new URL(site).origin !== site)
)
  throw Error("Use an HTTPS origin for SITE_URL");
const opts = {
  bundle: true,
  write: false,
  jsx: "automatic",
  loader: { ".txt": "text", ".css": "empty" },
  define: {
    "process.env.NODE_ENV": '"production"',
    "import.meta.env.DEV": "false",
    __OFFLINE__: "false",
  },
};
const ssr = await build({
  ...opts,
  platform: "node",
  format: "cjs",
  stdin: {
    contents: `import {App} from './src/main';import {renderToStaticMarkup} from 'react-dom/server';export const render=()=>renderToStaticMarkup(<App/>)`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
});
globalThis.window = {};
globalThis.location = { protocol: "https:", pathname: "/" };
globalThis.document = {
  getElementById: () => null,
  querySelector: () => null,
  cookie: "",
};
globalThis.matchMedia = () => ({ matches: true });
const mod = { exports: {} };
new Function("module", "exports", "require", ssr.outputFiles[0].text)(
  mod,
  mod.exports,
  require,
);
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const pages = {
  home: [
    "Social welfare in Dhanoa, Punjab",
    "Community support for government schools, student expenses, tree planting and family welfare in Dhanoa, Punjab.",
  ],
  blog: [
    "Community articles",
    "Read about school costs, volunteering, tree care and respectful ways to support neighbours in Dhanoa.",
  ],
  operators: [
    "Contact the team",
    "Contact the society about its work and local projects.",
  ],
  visit: [
    "Plan a visit",
    "Find Dhanoa in Punjab and confirm the venue and visiting arrangements before travelling.",
  ],
  terms: [
    "Terms and conditions",
    "Terms for using the trust website, making enquiries and donating.",
  ],
  cookies: [
    "Cookie preferences",
    "Manage optional maps and storage preferences.",
  ],
  privacy: [
    "Privacy policy",
    "Read how contact, subscription and transfer reports are handled.",
  ],
  "transfer-help": [
    "Transfer help",
    "How to report an incorrect transfer or request a statement check.",
  ],
  confirm: ["Confirm subscription", "Confirm newsletter subscription."],
  unsubscribe: ["Unsubscribe", "Manage newsletter subscription."],
  missing: ["Page not found", "Return to the website."],
};
for (const row of read("src/pages.txt").split("\n"))
  if (row.includes("|")) {
    const [id, label, , intro] = row.split("|");
    pages[id] = [label, intro];
  }
const indexed = [];
for (const [id, [heading, description]] of Object.entries(pages)) {
  const path = id === "home" ? "/" : "/" + id + "/";
  location.pathname = path;
  const robots = ![
    "confirm",
    "unsubscribe",
    "missing",
    "archive",
    "photos",
  ].includes(id);
  if (robots) indexed.push(path);
  const name = esc(heading + " | " + title);
  const desc = esc(
    description.length > 160
      ? description.slice(0, 156).replace(/\s+\S*$/, "") + "…"
      : description,
  );
  const pic = ["trees", "relief", "students"].includes(id) ? id : "schools";
  const meta =
    "<title>" +
    name +
    '</title><meta name="description" content="' +
    desc +
    '"><meta property="og:title" content="' +
    name +
    '"><meta property="og:description" content="' +
    desc +
    '"><meta property="og:type" content="website">' +
    (!robots || !site || process.env.RELEASE_STAGE !== "production"
      ? '<meta name="robots" content="noindex">'
      : '<link rel="canonical" href="' +
        site +
        path +
        '"><meta property="og:url" content="' +
        site +
        path +
        '"><meta property="og:image" content="' +
        site +
        "/" +
        pic +
        '.webp">');
  const org =
    id === "home"
      ? '<script type="application/ld+json">' +
        JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: title,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Dhanoa",
            addressRegion: "Punjab",
            addressCountry: "IN",
          },
          ...(site ? { url: site, logo: site + "/trust.svg" } : {}),
        }) +
        "</script>"
      : "";
  const html = layout
    .replace(/<meta name="description"[^>]*>/, "")
    .replace(/<title>.*?<\/title>/, meta + org)
    .replace(
      /<div id="root">[\s\S]*?<\/body>/,
      () => '<div id="root">' + mod.exports.render() + "</div></body>",
    );
  const dir = id === "missing" || id === "home" ? "dist" : "dist/" + id;
  fs.mkdirSync(dir, { recursive: true });
  write(dir + "/" + (id === "missing" ? "404" : "index") + ".html", html);
}
write("dist/routes.json", JSON.stringify(indexed));
const imgs = {};
for (const file of fs.readdirSync("dist").filter((f) => f.endsWith(".webp")))
  imgs[file.split(".")[0]] =
    "data:image/webp;base64," +
    fs.readFileSync("dist/" + file).toString("base64");
fs.mkdirSync("preview", { recursive: true });
for (const [entry, name, path] of [
  ["main", "Dhanoa-Welfare", "index"],
  ["sandbox", "Staff-Demo", "manage/index"],
]) {
  const page = read("dist/" + path + ".html");
  let css = Array.from(page.matchAll(/href="(\/assets\/[^"]+\.css)"/g), (m) =>
    read("dist" + m[1]),
  ).join("\n");
  if (!css) throw Error("Missing CSS");
  for (const n of [1, 2])
    css = css.replaceAll(
      "/" + n + ".ttf",
      "data:font/ttf;base64," +
        fs.readFileSync("dist/" + n + ".ttf").toString("base64"),
    );
  const out = await build({
    ...opts,
    define: { ...opts.define, __OFFLINE__: "true" },
    entryPoints: ["src/" + entry + ".tsx"],
    format: "iife",
    minify: true,
  });
  write(
    "preview/" + name + ".html",
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' +
      name +
      '</title><meta name="offline"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
      css +
      '</style></head><body><div id="root"></div><script>window.pictures=' +
      JSON.stringify(imgs) +
      ";<\/script><script>" +
      out.outputFiles[0].text.replaceAll("</script", "<\\/script") +
      "</script></body></html><!--" +
      read("public/OFL.txt") +
      "-->",
  );
}
console.log(
  "Rendered",
  Object.keys(pages).length,
  "pages and two self-contained previews.",
  site || "No SITE_URL. Search indexing is off.",
);
