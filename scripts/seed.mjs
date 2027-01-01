import fs from "node:fs";
const data = JSON.parse(fs.readFileSync("src/articles.json", "utf8"));
const columns = Object.keys(data[0]);
fs.writeFileSync(
  "postgres/seed.sql",
  "insert into public.trust_articles (" +
    columns.join(",") +
    ") values\n" +
    data
      .map(
        (r) =>
          "(" +
          columns.map((k) => "'" + r[k].replaceAll("'", "''") + "'").join(",") +
          ")",
      )
      .join(",\n") +
    "\non conflict (kind,slug) do nothing;\n",
);
