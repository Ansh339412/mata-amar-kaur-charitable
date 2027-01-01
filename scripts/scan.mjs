import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const read = (p) => fs.readFileSync(p, "utf8");
const files = fs
  .readdirSync(".", { recursive: false })
  .filter((f) => ![".git", ".wrangler", "node_modules", "preview"].includes(f));
function scan(p) {
  if (fs.lstatSync(p).isSymbolicLink()) return;
  if (fs.statSync(p).isDirectory()) {
    for (const f of fs.readdirSync(p)) scan(path.join(p, f));
    return;
  }
  if (!/\.(tsx?|mjs|jsonc?|js|html|sql|py|md|css|txt)$/.test(p)) return;
  const s = read(p);
  assert(
    !/(?:postgres(?:ql)?:\/\/[^\s]+:[^\s]+@|-----BEGIN (?:RSA )?PRIVATE KEY-----|rzp_live_[A-Za-z0-9]{10,}|\bAKIA[A-Z0-9]{16}\b|\bghp_[A-Za-z0-9]{30,})/.test(
      s,
    ),
    "Check credential pattern in " + p,
  );
  if (p.startsWith("dist/"))
    assert(
      !/PRACTICE000|SYNTHETIC|BANK_PUBLIC_JSON|registered charitable trust|registered trust|EXAMPLE ONLY|Practice workspace|API_KEY|DATABASE_URL/i.test(
        s,
      ),
      "Check production text in " + p,
    );
}
files.forEach(scan);
let links = 0,
  pages = 0;
for (const name of fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => f.endsWith(".html"))) {
  const s = read("dist/" + name);
  pages++;
  assert(s.includes("<title>") && s.includes('name="viewport"'), name);
  for (const [, url] of s.matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
    assert(fs.existsSync("dist" + url), name + " -> " + url);
    links++;
  }
}
console.log(
  pages,
  "HTML files,",
  links,
  "static local references, restricted copy and credential patterns passed",
);
