import { createRoot } from "react-dom/client";

import { Portal, type Api } from "./Portal";
import articles from "./articles.json";

const rows = articles.map((x, i) => ({ ...x, id: String(i + 1), revision: 1 }));

const entries: any[] = [
  "Student assistance",
  "Government schools",
  "Family support",
].map((purpose, i) => ({
  id: "sample" + i,
  purpose,
  created: new Date().toISOString(),
  amount: (i + 1) * 250000,
  sent: "2026-01-01",
  status: "pending",
  reference: "PRACTICE000" + i,
  suffix: "000" + i,
}));
const events: any[] = [];
const api: Api = async (op, p = {}, x) => {
  if (op === "session") return { mode: "preview", email: "Practice manager" };
  if (op === "finance" && x && "action" in x) {
    const r = entries.find((r) => r.id === x.id);
    if (x.action === "list") {
      const count = (key: string) =>
        entries.filter((r) => r.status === key).length;
      return {
        rows: entries.filter(
          (r) =>
            (!x.filter || r.status === x.filter) &&
            JSON.stringify(r).toLowerCase().includes(String(x.q).toLowerCase()),
        ),
        pending: count("pending"),
        ready: count("verified"),
        issued: count("issued"),
        total: entries.reduce(
          (s, r) =>
            s + (["verified", "issued"].includes(r.status) ? r.amount : 0),
          0,
        ),
      };
    }
    if (x.action === "activity") return { rows: events };
    if (x.action === "detail")
      return {
        row: { ...r },
        history: events.filter((e) => e.target === r.id),
        canIssue: true,
      };
    if (x.action === "receipt" && r.status === "issued")
      return {
        receipt: {
          ...r,
          number: r.receipt,
          wording: "Practice document only. No funds received.",
        },
      };
    if (
      x.action === "verify" &&
      r.status === "pending" &&
      r.reference === x.reference &&
      Number(x.amount) * 100 === r.amount
    )
      Object.assign(r, {
        status: "verified",
        credited: x.credited,
        reviewer: "Practice manager",
      });
    else if (x.action === "reject" && r.status === "pending")
      Object.assign(r, { status: "rejected", reason: x.reason });
    else if (x.action === "issue" && r.status === "verified")
      Object.assign(r, {
        status: "issued",
        issued: new Date().toISOString(),
        receipt: "SAMPLE-" + r.id,
      });
    else throw Error("Check the practice amount and reference.");
    events.unshift({
      at: new Date().toISOString(),
      action: x.action,
      actor: "Practice manager",
      target: r.id,
    });
    return { ok: true };
  }
  if (op === "traffic") {
    const daily = Array.from({ length: +p.days }, (_, i) => {
      const day = new Date(Date.now() + 19800000 - i * 86400000)
          .toISOString()
          .slice(0, 10),
        visitors = 18 + ((i * 37 + 19) % 93);
      return { day, visitors, views: visitors * 2 + 11 };
    });
    const views = daily.reduce((n, x) => n + x.views, 0);
    return {
      traffic: {
        daily,
        views,
        visitors: Math.floor(views / 3),
        pages: ["Home", "Donations", "School funding", "News", "Contact"].map(
          (page, i) => ({
            page,
            views: Math.floor(views * [0.4, 0.24, 0.17, 0.11, 0.08][i]),
            visitors: 0,
          }),
        ),
      },
    };
  }
  if (op === "save" && x && "slug" in x) {
    const r = {
      ...x,
      id: x.id || String(rows.length + 1),
      revision: (Number(x.revision) || 0) + 1,
    } as (typeof rows)[number];
    if (!x.id && rows.some((a) => a.slug === x.slug && a.kind === x.kind))
      throw Error("Choose another slug.");
    if (x.id)
      rows.splice(
        rows.findIndex((a) => a.id === x.id),
        1,
      );
    rows.unshift(r);
    return { post: r };
  }
  if (p.id) return { post: rows.find((r) => r.id === p.id) };

  const list = rows
    .filter((r) => r.title.toLowerCase().includes(p.q.toLowerCase()))
    .slice(Number(p.page) * 15);
  return { rows: list.slice(0, 15), more: list.length > 15 };
};
createRoot(document.getElementById("root")!).render(
  <>
    <div className="practice">
      Practice workspace · Example donations · Changes clear on reload
    </div>
    <Portal api={api} demo />
  </>,
);
