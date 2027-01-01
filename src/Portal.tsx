import { Traffic, type TrafficReport } from "./Records";
import { NeonPanel } from "./NeonPanel";
import { authClient, neonFunctionUrl } from "./neonClient";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  Search,
  Plus,
  LogOut,
  BookOpen,
  Wallet,
  ChevronRight,
  ChartColumn,
  History,
  RefreshCw,
  Landmark,
  Printer,
  Check,
  FileText,
  X,
} from "lucide-react";
import { Mark, photo } from "./ui";
import { society } from "./data";
import "./portal.css";
type Post = {
  id?: string;
  revision?: number;
  title: string;
  kind: string;
  slug: string;
  summary: string;
  body: string;
  topic: string;
  image: string;
  cover?: string | null;
  alt?: string;
  published_at: string | null;
};

type Row = {
  id: string;
  reference: string;
  suffix: string;
  amount: number;
  created: string;
  status: string;
  purpose: string;
  donor?: string;
  email?: string;
  sent: string;
  reason?: string;
  credited?: string;
  receipt?: string;
  reviewer?: string;
};
type Event = { action: string; actor: string; at: string; target?: string };
type Print = {
  number: string;
  donor?: string;
  amount: number;
  purpose: string;
  issued: string;
  credited: string;
  wording: string;
  suffix: string;
};
type Result = {
  email?: string;
  mode?: string;
  post?: Post;
  traffic?: TrafficReport;
  row?: Row;
  history?: Event[];
  rows?: any[];
  more?: boolean;
  total?: number;
  ready?: number;
  pending?: number;
  issued?: number;
  canIssue?: boolean;
  receipt?: Print;
  ok?: boolean;
};
export type Api = (
  op: string,
  params?: Record<string, string>,
  body?: Post | { action: string; [key: string]: unknown },
) => Promise<Result>;
export const service: Api = async (op, params = {}, body) => {
  const headers: Record<string, string> = body
    ? { "Content-Type": "application/json" }
    : {};
  if (authClient) {
    try {
      const tok = await authClient.token();
      if (tok.data?.token) {
        headers.Authorization = `Bearer ${tok.data.token}`;
      }
    } catch {
      // unauthenticated; backend returns 401
    }
  }
  const r = await fetch(
    (neonFunctionUrl || "") +
      "/manage/api?" +
      new URLSearchParams({ op, ...params }),
    {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(18000),
    },
  );
  if (r.status === 401 || r.status === 403)
    window.dispatchEvent(new window.Event("accesslost"));
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Access unavailable.");
  return data;
};
const money = (n: number) =>
  "₹" + (n / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const date = (n: string) =>
  new Date(n).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const blank: Post = {
  kind: "news",
  title: "",
  slug: "",
  topic: "",
  body: "",
  summary: "",
  image: "schools",
  published_at: null,
};
const status = (p: Post) =>
  !p.published_at
    ? "Draft"
    : Date.parse(p.published_at) > Date.now()
      ? "Scheduled"
      : "Published";
function Editor({
  initial,
  lock,
  api,
  exit,
}: {
  initial: Post;
  lock: (busy: boolean) => void;
  api: Api;
  exit: (message?: string) => void;
}) {
  const [post, set] = useState(initial),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [preview, show] = useState(false),
    [action, select] = useState(
      initial.id && initial.published_at ? "keep" : "draft",
    ),
    [when, schedule] = useState("");
  const dirty =
    JSON.stringify(post) !== JSON.stringify(initial) ||
    when !== "" ||
    action !== (initial.id && initial.published_at ? "keep" : "draft");
  useEffect(() => {
    function leave(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);
  function patch(changes: Partial<Post>) {
    set({ ...post, ...changes });
  }
  async function upload(file: File) {
    fail("");
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5242880
    )
      return fail("Choose JPG, PNG or WebP up to 5 MB.");
    lock(true);
    wait(true);
    try {
      const bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > 24000000) {
        bitmap.close();
        throw Error();
      }
      const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d")!;
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      for (const quality of [0.85, 0.7, 0.5, 0.35]) {
        const cover = canvas.toDataURL("image/jpeg", quality);
        if (cover.length < 700000) {
          patch({ cover, alt: "" });
          return;
        }
      }
      throw Error();
    } catch {
      fail("Image cannot be processed. Try a smaller photograph.");
    } finally {
      lock(false);
      wait(false);
    }
  }
  async function save() {
    const time = action === "schedule" ? new Date(when + ":00+05:30") : null;
    if (time && !(time.getTime() > Date.now()))
      return fail("Choose a future time in India.");
    const payload = {
      ...post,
      published_at: time
        ? time.toISOString()
        : action === "publish"
          ? new Date().toISOString()
          : action === "keep"
            ? initial.published_at
            : null,
    };
    if (
      (action === "publish" || (initial.published_at && action !== "keep")) &&
      !confirm(
        action === "publish"
          ? "Publish this post publicly now?"
          : "Change its publication status and remove any currently visible version?",
      )
    )
      return;
    wait(true);
    lock(true);
    fail("");
    try {
      const { post: saved } = await api("save", {}, payload);
      if (!saved) throw Error("Save failed.");
      exit(saved.title + " · " + status(saved));
    } catch (e) {
      fail((e as Error).message);
      wait(false);
    } finally {
      lock(false);
    }
  }
  async function remove() {
    if (
      !post.id ||
      !confirm(`Delete "${post.title || "this post"}" permanently?`)
    )
      return;
    wait(true);
    lock(true);
    fail("");
    try {
      await api("delete", {}, { action: "delete", id: post.id });
      exit((post.title || "Post") + " · deleted");
    } catch (e) {
      fail((e as Error).message);
      wait(false);
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <button
        className="plain"
        disabled={busy}
        onClick={() => {
          if (!dirty || confirm("Discard unsaved changes?")) exit();
        }}
      >
        <ArrowLeft /> All posts
      </button>
      <div className="deskTitle">
        <h1>{post.id ? "Edit post" : "New post"}</h1>
        <div className="toolbar">
          {post.id && (
            <button type="button" disabled={busy} onClick={remove}>
              Delete post
            </button>
          )}
          <button onClick={() => show(!preview)}>
            {preview ? "Close preview" : "Preview article"}
          </button>
        </div>
      </div>
      {preview && (
        <article className="surface proof">
          <img src={post.cover || photo(post.image)} alt={post.alt || ""} />
          <small>
            {post.topic} · {post.kind}
          </small>
          <h2>{post.title || "Untitled"}</h2>
          <p>{post.summary}</p>
          <div>{post.body}</div>
        </article>
      )}
      <form
        className="surface"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <fieldset disabled={busy}>
          <div className="fields">
            <label>
              Section
              <select
                disabled={!!post.id}
                value={post.kind}
                onChange={(e) => patch({ kind: e.target.value })}
              >
                <option value="news">News</option>
                <option value="blog">Blog</option>
              </select>
            </label>
            <label>
              Topic
              <input
                required
                maxLength={70}
                value={post.topic}
                onChange={(e) => patch({ topic: e.target.value })}
              />
            </label>
          </div>
          <label>
            Headline
            <input
              required
              maxLength={180}
              value={post.title}
              onChange={(e) => patch({ title: e.target.value })}
              onBlur={() => {
                if (!post.id && !post.slug)
                  patch({
                    slug: post.title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .slice(0, 100)
                      .replace(/^-|-$/g, ""),
                  });
              }}
            />
          </label>
          <label>
            URL slug · /{post.kind}/
            <input
              disabled={!!post.id}
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              title="Lowercase letters, numbers and single hyphens"
              maxLength={100}
              value={post.slug}
              onChange={(e) => patch({ slug: e.target.value })}
            />
          </label>
          <label>
            Summary · {post.summary.length}/450
            <textarea
              required
              rows={3}
              maxLength={450}
              value={post.summary}
              onChange={(e) => patch({ summary: e.target.value })}
            />
          </label>
          <label>
            Article text
            <textarea
              required
              rows={10}
              maxLength={60000}
              value={post.body}
              onChange={(e) => patch({ body: e.target.value })}
            />
          </label>
          <label className="coverPicker">
            Upload cover image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
            <small>
              JPG, PNG or WebP · Up to 5 MB. Only upload photos approved for
              public use.
            </small>
          </label>
          {post.cover && (
            <div className="coverUpload">
              <img src={post.cover} alt={post.alt || ""} />
              <label>
                Image description
                <input
                  required
                  maxLength={180}
                  value={post.alt || ""}
                  onChange={(e) => patch({ alt: e.target.value })}
                />
              </label>
              <button
                type="button"
                onClick={() => patch({ cover: null, alt: "" })}
              >
                Remove upload
              </button>
            </div>
          )}
          <div className="fields">
            <label>
              {post.cover ? "Fallback image" : "Cover image"}
              <select
                value={post.image}
                onChange={(e) => patch({ image: e.target.value })}
              >
                {["schools", "students", "trees", "relief"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Publication
              <select value={action} onChange={(e) => select(e.target.value)}>
                {initial.published_at && (
                  <option value="keep">
                    Keep {date(initial.published_at)} IST
                  </option>
                )}
                <option value="draft">
                  {initial.published_at
                    ? "Withdraw to drafts"
                    : "Save as draft"}
                </option>
                <option value="publish">Publish now</option>
                <option value="schedule">Schedule</option>
              </select>
            </label>
          </div>
          {action === "schedule" && (
            <label>
              Publish at · India time
              <input
                type="datetime-local"
                required
                value={when}
                onChange={(e) => schedule(e.target.value)}
              />
            </label>
          )}
          <p>
            Check facts and permissions. Never include a household’s private
            details or student records. Published edits are visible to visitors.
          </p>
          {error && <p role="alert">{error}</p>}
          <button className="solid">
            {busy
              ? "Saving…"
              : action === "keep"
                ? "Save changes"
                : action === "publish"
                  ? "Publish now"
                  : action === "schedule"
                    ? "Schedule post"
                    : "Save draft"}
          </button>
        </fieldset>
      </form>
    </>
  );
}
const labels: Record<string, string> = {
  pending: "Pending verification",
  verified: "Verified",
  rejected: "Rejected",
  issued: "Receipt issued",
};
const nav = [
  ["Donations", Wallet],
  ["News & articles", BookOpen],
  ["Traffic", ChartColumn],
  ["Activity", History],
] as const;
function Events({ rows }: { rows: Event[] }) {
  return (
    <ol className="eventFeed">
      {rows.map((e, i) => (
        <li key={i}>
          <b>
            {e.action} {e.target && " · " + e.target}
          </b>
          <small>
            {e.actor} · {date(e.at)} IST
          </small>
        </li>
      ))}
    </ol>
  );
}
function Review({
  api,
  id,
  close,
  preview,
}: {
  api: Api;
  id: string;
  close: () => void;
  preview: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [detail, set] = useState<Result>(),
    [view, change] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [doc, print] = useState<Print>();
  const row = detail?.row;
  const request = (action: string, args = {}) =>
    api("finance", {}, { action, id, ...args });
  useEffect(() => {
    ref.current?.showModal();
    request("detail")
      .then(set)
      .catch(() => fail("This record is unavailable. Close and refresh."));
    return () => ref.current?.close();
  }, []);
  async function run(form: HTMLFormElement) {
    if (busy || !row) return;
    const args = Object.fromEntries(new FormData(form));
    if (
      !confirm(
        (view === "verify"
          ? "Verify the matched bank credit"
          : view === "reject"
            ? "Reject this report"
            : "Issue a permanent receipt") +
          " for " +
          money(row.amount) +
          "?",
      )
    )
      return;
    lock(true);
    fail("");
    tell("");
    try {
      await request(view, { ...args, confirm: true });
      change("");
      set(undefined);
      set(await request("detail"));
      tell(
        view === "verify"
          ? "Bank credit verified."
          : view === "reject"
            ? "Report rejected."
            : "Receipt issued.",
      );
    } catch (e) {
      fail((e as Error).message + " Check the current record before retrying.");
    } finally {
      lock(false);
    }
  }
  async function receipt() {
    lock(true);
    try {
      const data = await request("receipt");
      if (!data.receipt) throw Error();
      print(data.receipt);
    } catch {
      fail("Receipt unavailable.");
    } finally {
      lock(false);
    }
  }
  return (
    <dialog
      className="reviewDialog"
      aria-label="Transfer review"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <button
        className="back"
        aria-label="Close review"
        disabled={busy}
        onClick={close}
      >
        <X size={18} />
      </button>
      {doc ? (
        <>
          <section className="issuedSheet">
            <Mark />
            <b>{society}</b>
            <h2>
              {preview ? "SAMPLE · No monetary value" : "Donation receipt"}
            </h2>
            <p>
              {doc.number} · {date(doc.issued)} IST
            </p>
            <h3>{money(doc.amount)} INR</h3>
            <p>
              {doc.donor || "Anonymous"}
              <br />
              {doc.purpose}
            </p>
            <p>
              Credit date · {doc.credited}
              <br />
              Reference ending · {doc.suffix}
            </p>
            <p>{doc.wording}</p>
          </section>
          <button className="solid" onClick={() => window.print()}>
            <Printer size={17} />
            Print or save PDF
          </button>
          <button onClick={() => print(undefined)}>Back to history</button>
        </>
      ) : (
        <>
          {error && <p role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          {!row && !error && <p role="status">Loading transfer…</p>}
          {row && (
            <>
              <small className={"badge " + row.status}>
                {labels[row.status]}
              </small>
              <h2>{money(row.amount)}</h2>
              <p>
                {row.purpose} · Sent {row.sent}
              </p>
              <dl>
                <dt>Reported reference</dt>
                <dd>{row.reference}</dd>
                <dt>Submitted by</dt>
                <dd>
                  {row.donor || "Anonymous"} {row.email}
                </dd>
                {row.reason && (
                  <>
                    <dt>Reason for rejection</dt>
                    <dd>{row.reason}</dd>
                  </>
                )}
                {row.credited && (
                  <>
                    <dt>Bank credit matched</dt>
                    <dd>
                      {row.credited} · {row.reviewer}
                    </dd>
                  </>
                )}
              </dl>
              {row.status === "pending" && !view && (
                <>
                  <p>
                    Check the organisation’s bank statement independently. A
                    screenshot or a submitted reference is insufficient.
                  </p>
                  <div className="actions">
                    <button className="solid" onClick={() => change("verify")}>
                      <Landmark size={16} />
                      Match bank credit
                    </button>
                    <button onClick={() => change("reject")}>Reject</button>
                  </div>
                </>
              )}
              {row.status === "verified" &&
                !view &&
                (detail.canIssue ? (
                  <button className="solid" onClick={() => change("issue")}>
                    Issue receipt
                  </button>
                ) : (
                  <p>
                    Issuing is unavailable until the receipt wording is
                    approved.
                  </p>
                ))}
              {row.status === "issued" && (
                <button disabled={busy} className="solid" onClick={receipt}>
                  <FileText size={16} />
                  View receipt {row.receipt}
                </button>
              )}
              {view && (
                <form
                  key={view}
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(e.currentTarget);
                  }}
                >
                  <fieldset disabled={busy}>
                    {view === "verify" ? (
                      <>
                        <label>
                          Reference on bank statement
                          <input
                            required
                            name="reference"
                            autoComplete="off"
                            maxLength={65}
                          />
                        </label>
                        <label>
                          Credited amount in INR
                          <input
                            type="number"
                            name="amount"
                            step="0.01"
                            required
                            min="0.01"
                          />
                        </label>
                        <label>
                          Bank credit date
                          <input
                            type="date"
                            name="credited"
                            min={row.sent}
                            required
                          />
                        </label>
                      </>
                    ) : view === "reject" ? (
                      <label>
                        Reason for rejection
                        <textarea
                          name="reason"
                          minLength={5}
                          maxLength={350}
                          required
                          placeholder="Avoid private bank details"
                        />
                      </label>
                    ) : (
                      <p>
                        Check the donor name and amount. An issued receipt
                        cannot be changed here.
                      </p>
                    )}
                    <label className="confirmCheck">
                      <input type="checkbox" required />
                      {view === "verify"
                        ? "I checked this credit against the bank statement."
                        : view === "issue"
                          ? "The receipt details are correct."
                          : "I reviewed the reason for rejection."}
                    </label>
                    <div className="actions">
                      <button
                        className={view === "reject" ? "danger" : "solid"}
                      >
                        <Check size={16} />
                        {busy
                          ? "Saving…"
                          : view === "verify"
                            ? "Confirm verification"
                            : view === "issue"
                              ? "Confirm issuance"
                              : "Confirm rejection"}
                      </button>
                      <button type="button" onClick={() => change("")}>
                        Cancel
                      </button>
                    </div>
                  </fieldset>
                </form>
              )}
              <hr />
              <h3>Activity history</h3>
              <Events rows={detail.history || []} />
            </>
          )}
        </>
      )}
    </dialog>
  );
}
export function Portal({
  api = service,
  demo = false,
}: {
  api?: Api;
  demo?: boolean;
}) {
  const [session, login] = useState<Result>(),
    [tab, show] = useState(0),
    [result, set] = useState<Result>(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false),
    [edit, open] = useState<Post>(),
    [id, pick] = useState(""),
    [notice, tell] = useState(""),
    [version, reload] = useState(0);
  const [filters, store] = useState(
    nav.map(() => ({ q: "", page: 0, days: 0, filter: "" })),
  );
  const query = filters[tab];
  const update = (x: Partial<typeof query>) => {
    store(filters.map((f, i) => (tab === i ? { ...f, page: 0, ...x } : f)));
    set(undefined);
  };
  const refresh = () => reload((x) => x + 1);
  useEffect(() => {
    let active = true,
      who = "";
    function lost() {
      if (active) {
        active = false;
        login(undefined);
        set(undefined);
        open(undefined);
        pick("");
        fail(
          authClient
            ? "Sign in below with your staff account to access Donations, Articles, Traffic, and Activity."
            : "Session unavailable. Sign in again to continue.",
        );
      }
    }
    async function auth() {
      if (!active) return;
      try {
        const r = await api("session");
        if (!active) return;
        if (!r.email || (who && who !== r.email)) return lost();
        who = r.email;
        login(r);
      } catch {
        lost();
      }
    }
    auth();
    const check = () => {
      if (!document.hidden) auth();
    };
    const timer = setInterval(check, 300000);
    window.addEventListener("accesslost", lost);
    window.addEventListener("neon-auth-changed", auth);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("accesslost", lost);
      window.removeEventListener("neon-auth-changed", auth);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [api]);
  useEffect(() => {
    if (!session || tab === 2 || (tab === 1 && edit)) return;
    let active = true;
    fail("");
    set(undefined);
    const timer = setTimeout(
      () => {
        (tab === 1
          ? api("articles", { q: query.q, page: String(query.page) })
          : api(
              "finance",
              {},
              { action: tab === 0 ? "list" : "activity", ...query },
            )
        )
          .then((r) => {
            if (active) set(r);
          })
          .catch(() => {
            if (active)
              fail("Could not load records. Check your connection and retry.");
          });
      },
      query.q ? 230 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [tab, session, query, edit, version, api]);
  async function load(id: string) {
    lock(true);
    try {
      const r = await api("articles", { id });
      if (!r.post) throw Error();
      open(r.post);
    } catch {
      fail("Post could not be opened.");
    } finally {
      lock(false);
    }
  }
  const rows = result?.rows || [];
  return (
    <div className="desk">
      <header>
        <a className="deskBrand" href={demo ? "#/" : "/"}>
          <Mark />
          {society}
        </a>
        {session && (
          <div>
            {session.email}
            {!demo &&
              (authClient ? (
                <button
                  type="button"
                  onClick={async () => {
                    await authClient?.signOut();
                    window.dispatchEvent(new window.Event("neon-auth-changed"));
                  }}
                >
                  Sign out <LogOut size={16} />
                </button>
              ) : (
                <a href="/cdn-cgi/access/logout">
                  Sign out <LogOut size={16} />
                </a>
              ))}
          </div>
        )}
      </header>
      <main>
        {!session ? (
          <section className="surface">
            <h1>Staff access</h1>
            <p role="status">{error || "Checking sign-in…"}</p>
            {error && (
              <button onClick={() => location.reload()}>Retry sign-in</button>
            )}
          </section>
        ) : (
          <>
            <nav className="sections" aria-label="Management">
              {nav.map(([name, Icon], n) => (
                <button
                  key={name}
                  disabled={busy}
                  aria-pressed={tab === n}
                  onClick={() => {
                    show(n);
                    set(undefined);
                    tell("");
                    fail("");
                    refresh();
                  }}
                >
                  <Icon size={18} />
                  {name}
                  {n === 1 && edit && " •"}
                </button>
              ))}
              <span>
                {demo
                  ? "Practice"
                  : session.mode === "preview"
                    ? "Private preview"
                    : "Manager"}
              </span>
            </nav>
            {edit && (
              <div hidden={tab !== 1}>
                <Editor
                  api={api}
                  initial={edit}
                  lock={lock}
                  exit={(m) => {
                    open(undefined);
                    tell(m || "");
                    if (m) update({ q: "" });
                  }}
                />
              </div>
            )}
            {id && (
              <Review
                id={id}
                api={api}
                preview={session.mode !== "production"}
                close={() => {
                  pick("");
                  refresh();
                }}
              />
            )}
            {tab === 2 ? (
              <Traffic
                fetchStats={async (days) =>
                  (await api("traffic", { days })).traffic!
                }
              />
            ) : (
              !(edit && tab === 1) && (
                <>
                  <div className="deskTitle">
                    <div>
                      <small>
                        Staff workspace &nbsp; / &nbsp; {nav[tab][0]}
                      </small>
                      <h1>
                        {
                          [
                            "Donation register",
                            "News & articles",
                            "",
                            "Activity history",
                          ][tab]
                        }
                      </h1>
                    </div>
                    {tab === 0 ? (
                      <select
                        aria-label="Reporting period"
                        value={query.days}
                        onChange={(e) =>
                          update({ days: Number(e.target.value) })
                        }
                      >
                        {[0, 7, 30, 90, 365].map((d) => (
                          <option value={d} key={d}>
                            {d ? "Last " + d + " days" : "All dates"}
                          </option>
                        ))}
                      </select>
                    ) : tab === 1 ? (
                      <button
                        className="solid"
                        disabled={busy}
                        onClick={() => open({ ...blank })}
                      >
                        <Plus size={18} />
                        New post
                      </button>
                    ) : null}
                  </div>
                  {notice && <p role="status">{notice}</p>}
                  {tab === 0 && (
                    <>
                      <div className="metrics">
                        {[
                          [
                            "Verified total",
                            result ? money(Number(result.total)) : "—",
                          ],
                          ["Pending verification", result?.pending],
                          ["Awaiting receipt", result?.ready],
                          ["Receipts issued", result?.issued],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <small>{label}</small>
                            <strong>{value ?? "—"}</strong>
                          </div>
                        ))}
                      </div>
                      <p className="caption">
                        Totals include verified credits and issued receipts
                        once, grouped by submission date in India. Search and
                        status filters apply to the list.
                      </p>
                    </>
                  )}
                  <section className="surface">
                    <div className="toolbar">
                      {tab !== 3 && (
                        <label>
                          <Search size={17} />
                          <input
                            type="search"
                            maxLength={80}
                            value={query.q}
                            onChange={(e) => update({ q: e.target.value })}
                            aria-label="Search records"
                            placeholder={
                              tab
                                ? "Title, topic or section"
                                : "Reference, receipt or programme"
                            }
                          />
                        </label>
                      )}
                      {tab === 0 && (
                        <select
                          aria-label="Donation status"
                          value={query.filter}
                          onChange={(e) => update({ filter: e.target.value })}
                        >
                          <option value="">All statuses</option>
                          {Object.entries(labels).map(([k, t]) => (
                            <option key={k} value={k}>
                              {t}
                            </option>
                          ))}
                        </select>
                      )}
                      <button onClick={refresh}>
                        <RefreshCw size={16} />
                        Refresh
                      </button>
                    </div>
                    {error ? (
                      <p role="alert">{error}</p>
                    ) : !result ? (
                      <p role="status">Loading records…</p>
                    ) : !rows.length ? (
                      <p role="status">
                        {query.q || query.filter
                          ? "No matching records."
                          : "No records in this view."}
                      </p>
                    ) : tab === 3 ? (
                      <Events rows={rows} />
                    ) : tab === 1 ? (
                      rows.map((p: Post) => (
                        <button
                          className="entry postEntry"
                          key={p.id}
                          disabled={busy}
                          onClick={() => load(p.id!)}
                        >
                          <strong>{p.title}</strong>
                          <span>
                            {p.kind} · {p.topic}
                          </span>
                          <span className="badge">{status(p)}</span>
                          <ChevronRight size={18} />
                        </button>
                      ))
                    ) : (
                      rows.map((r: Row) => (
                        <button
                          className="entry"
                          key={r.id}
                          onClick={() => pick(r.id)}
                        >
                          <span>
                            <strong>{r.purpose}</strong>
                            <small>{date(r.created)} IST</small>
                          </span>
                          <span>
                            •• {r.suffix}
                            <small>{r.receipt}</small>
                          </span>
                          <span className={"badge " + r.status}>
                            {labels[r.status]}
                          </span>
                          <strong>{money(r.amount)}</strong>
                        </button>
                      ))
                    )}
                    <div className="pager">
                      {query.page > 0 && (
                        <button
                          onClick={() => update({ page: query.page - 1 })}
                        >
                          Previous
                        </button>
                      )}
                      {result?.more && (
                        <button
                          onClick={() => update({ page: query.page + 1 })}
                        >
                          Next
                        </button>
                      )}
                    </div>
                  </section>
                </>
              )
            )}
          </>
        )}
        <NeonPanel />
      </main>
    </div>
  );
}
