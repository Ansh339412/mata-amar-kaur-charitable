import fs from "node:fs";
import { neon } from "@neondatabase/serverless";
const [file, action] = process.argv.slice(2);
if (!file) throw Error("Supply an exported JSON file");
const input = JSON.parse(fs.readFileSync(file, "utf8"));
if (Object.hasOwn(input, "gifts") || Object.hasOwn(input, "transfers"))
  throw Error("Financial records require a complete owner-managed restore.");
const fields = {
  trust_articles: [
    "kind",
    "slug",
    "title",
    "topic",
    "summary",
    "body",
    "image",
    "published_at",
  ],
  readers: ["email", "token", "active", "created"],
  messages: ["name", "email", "body", "created"],
};
const batches = [];
for (const [key, cols] of Object.entries(fields)) {
  const rows = input[key] || [];
  if (!Array.isArray(rows)) throw Error("Expected rows for " + key);
  console.log(key, rows.length);
  for (const row of rows) {
    if (cols.some((c) => !(c in row))) throw Error("Missing fields in " + key);
    batches.push([
      "insert into " +
        key +
        " (" +
        cols.join(",") +
        ") values (" +
        cols.map((_, i) => "$" + (i + 1)).join(",") +
        ")",
      cols.map((c) => row[c]),
    ]);
  }
}
if (!batches.length) throw Error("No data");
if (action !== "--apply") {
  console.log("Input checked. Nothing imported.");
  process.exit(0);
}
const sql = neon(process.env.DATABASE_URL);
await sql.transaction(batches.map(([q, args]) => sql.query(q, args)));
console.log("Import committed.");
