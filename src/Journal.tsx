import { useEffect, useState } from "react";
import local from "./articles.json";
import { href, society } from "./data";
import { neonFunctionUrl } from "./neonClient";
import { CTA, photo, Heading } from "./ui";
import { Picture } from "./arrival";
type Row = (typeof local)[number] & {
  alt?: string;
  id?: string;
  revision?: number;
  custom?: boolean;
};
const cover = (r: Row) =>
  r.custom ? "/api/cover?id=" + r.id + "&v=" + r.revision : photo(r.image);
const stamp = (v: string) =>
  new Date(v).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
export function Journal({
  kind,
  slug = "",
  compact = false,
}: {
  kind: string;
  slug?: string;
  compact?: boolean;
}) {
  const [q, search] = useState(""),
    [page, go] = useState(0),
    [retry, again] = useState(0);
  const [result, set] = useState<{ rows: Row[]; more: boolean } | null>(() =>
    __OFFLINE__ ? fallback() : null,
  );
  const [error, fail] = useState(false);
  function fallback() {
    const all = local.filter(
      (x) =>
        x.kind === kind &&
        (!slug || x.slug === slug) &&
        [x.title, x.summary, x.topic, x.body]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
    return {
      rows: all.slice(page * 6, page * 6 + 6),
      more: all.length > page * 6 + 6,
    };
  }
  useEffect(() => {
    const ab = new AbortController();
    fail(false);
    if (__OFFLINE__ || import.meta.env.DEV) {
      set(fallback());
      return;
    }
    set(null);
    const id = setTimeout(
      async () => {
        try {
          const r = await fetch(
            (neonFunctionUrl || "") +
              "/api/articles?" +
              new URLSearchParams({ kind, slug, q, page: String(page) }),
            { signal: ab.signal },
          );
          if (!r.ok) throw Error();
          const data = await r.json();
          if (!ab.signal.aborted) set(data);
        } catch {
          if (!ab.signal.aborted) fail(true);
        }
      },
      q ? 260 : 0,
    );
    return () => {
      clearTimeout(id);
      ab.abort();
    };
  }, [kind, slug, page, q, retry]);
  const row = result?.rows[0];
  useEffect(() => {
    if (slug && row) document.title = row.title + " · " + society;
  }, [row, slug]);
  const back = kind === "news" ? "All notices" : "All articles";
  const state = error ? (
    <p role="alert">
      Articles could not be loaded.{" "}
      <button className="underline" onClick={() => again(retry + 1)}>
        Try again
      </button>
    </p>
  ) : !result ? (
    <div
      className="skeleton h-48"
      role="status"
      aria-label="Loading articles"
    />
  ) : !row ? (
    <p role="status">
      {slug
        ? "This article is unavailable."
        : q
          ? "No matching articles."
          : "No publications at present."}
    </p>
  ) : null;
  if (slug)
    return (
      <article className="wrap reading">
        {state ||
          (row && (
            <>
              <Heading
                tag={row.topic + " · " + stamp(row.published_at)}
                title={row.title}
              />
              <p>{row.summary}</p>
              <p className="byline">{society} · Dhanoa, Punjab</p>
              <Picture src={cover(row)} alt={row.alt || ""} loading="eager" />
              {row.body
                .split(/\n+/)
                .filter(Boolean)
                .map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
            </>
          ))}
        <CTA id={kind} dark>
          {back}
        </CTA>
      </article>
    );
  return (
    <>
      {!compact && (
        <input
          className="mb-8 max-w-lg"
          type="search"
          placeholder="Search titles and articles"
          aria-label="Search publications"
          maxLength={80}
          value={q}
          onChange={(e) => {
            search(e.target.value);
            go(0);
          }}
        />
      )}
      {state || (
        <div className="dispatch">
          {result?.rows.slice(0, compact ? 3 : 6).map((x) => (
            <a key={x.slug} href={href(kind + "/" + x.slug)}>
              <div>
                <Picture src={cover(x)} alt={x.alt || ""} />
              </div>
              <small>
                {x.topic} &nbsp; · &nbsp; {stamp(x.published_at)}
              </small>
              <h3>{x.title}</h3>
              <p>{x.summary}</p>
              <b>Read {kind === "news" ? "notice" : "article"} ↗</b>
            </a>
          ))}
        </div>
      )}
      {compact ? (
        <CTA id={kind} dark>
          {back}
        </CTA>
      ) : (
        <div className="flex gap-5">
          {page > 0 && <button onClick={() => go(page - 1)}>← Previous</button>}
          {result?.more && <button onClick={() => go(page + 1)}>Next →</button>}
        </div>
      )}
    </>
  );
}
