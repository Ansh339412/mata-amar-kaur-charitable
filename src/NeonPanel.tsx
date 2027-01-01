import { useCallback, useEffect, useState } from "react";
import type { SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  Database,
  Edit3,
  FileText,
  Lock,
  LogOut,
  Mail,
  Radio,
  RefreshCw,
  Save,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  authClient,
  clearAuthTokenCache,
  neonFunctionUrl,
  realtimeClient,
} from "./neonClient";

type LiveArticle = {
  id: number;
  kind: string;
  slug: string;
  title: string;
  topic: string;
  summary: string;
  image: string;
  published_at: string | null;
  revision: number;
};

type Campaign = {
  id: number;
  eyebrow: string;
  subject: string;
  body: string;
  cta_label: string;
  cta_url: string;
  status: string;
  sent_count: number;
  created_by: string;
  created_at: string;
  sent_at: string | null;
};

type NewsletterSettings = {
  auto_send_welcome: boolean;
  eyebrow: string;
  welcome_subject: string;
  welcome_body: string;
  cta_label: string;
  cta_url: string;
};

type ContactMessage = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  body: string;
  created: string;
  read_at: string | null;
};

type AiKnowledgeStatus = {
  overview: {
    indexedSources: number;
    pendingSources: number;
    failedSources: number;
    totalChunks: number;
    lastSync: string | null;
  };
  health: {
    total_queries: number;
    avg_retrieval_ms: number;
    avg_generation_ms: number;
    failed_queries: number;
  };
  sources: Array<{
    source_id: string;
    source_type: string;
    classification: string;
    title: string;
    url: string;
    version: number;
    status: string;
    last_indexed: string;
  }>;
  syncRuns: Array<{
    id: number;
    trigger_type: string;
    status: string;
    discovered: number;
    updated: number;
    removed: number;
    unchanged: number;
    started_at: string;
  }>;
};

async function fetchSealedArticles(): Promise<SealedLiveQuery<LiveArticle>> {
  const res = await fetch(`${neonFunctionUrl}/realtime/articles`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to seal live query");
  return res.json();
}

function LiveArticlesSubscribed({
  sealedQuery,
}: {
  sealedQuery: SealedLiveQuery<LiveArticle>;
}) {
  const refreshQuery = useCallback(() => fetchSealedArticles(), []);
  const { data, status, error } = useLiveQuery(sealedQuery, { refreshQuery });

  if (status === "error") {
    return (
      <div className="neonAlert err" role="alert">
        <AlertCircle size={16} />
        <span>Realtime error: {error.message}</span>
      </div>
    );
  }
  if (!data) {
    return <small role="status">Syncing live articles from Postgres…</small>;
  }
  return (
    <div>
      <div className="neonCardHeader">
        <h3>
          <Radio size={18} /> Live Publications
        </h3>
        <span className="neonPill live">
          {status} · {data.length} rows
        </span>
      </div>
      <ul className="neonList">
        {data.slice(0, 5).map((a) => (
          <li className="neonListItem" key={a.id}>
            <div>
              <strong>{a.title}</strong>
              <small>
                {a.kind} · {a.topic} · rev {a.revision}
              </small>
            </div>
            <span className="neonPill">{a.kind}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LiveArticlesList() {
  const [sealed, setSealed] = useState<SealedLiveQuery<LiveArticle> | null>(
    null,
  );
  const [sealError, setSealError] = useState("");

  useEffect(() => {
    if (!neonFunctionUrl) return;
    fetchSealedArticles()
      .then(setSealed)
      .catch((e) => setSealError(String(e.message || e)));
  }, []);

  if (sealError) {
    return (
      <div className="neonAlert err" role="alert">
        <AlertCircle size={16} />
        <span>Realtime seal error: {sealError}</span>
      </div>
    );
  }
  if (!sealed) {
    return <small role="status">Connecting to Neon Realtime…</small>;
  }
  return <LiveArticlesSubscribed sealedQuery={sealed} />;
}

function OwnerNewsletterAdmin() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [owner, setOwner] = useState("");
  const [subscribers, setSubscribers] = useState({ total: 0, active: 0 });
  const [settings, setSettings] = useState<NewsletterSettings>({
    auto_send_welcome: true,
    eyebrow: "Welcome to Dhanoa Welfare",
    welcome_subject: "",
    welcome_body: "",
    cta_label: "Confirm & Visit Website →",
    cta_url: "",
  });
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [eyebrow, setEyebrow] = useState("Society Dispatch");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Explore Our Programmes →");
  const [ctaUrl, setCtaUrl] = useState("");
  const [includePending, setIncludePending] = useState(false);
  const [contactRows, setContactRows] = useState<ContactMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showInbox, setShowInbox] = useState(true);
  const [aiKnowledge, setAiKnowledge] = useState<AiKnowledgeStatus | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  async function getJwt() {
    if (!authClient) return "";
    const tok = await authClient.token();
    return tok.data?.token || "";
  }

  const loadAdmin = useCallback(async () => {
    if (!neonFunctionUrl || !authClient) return;
    setLoading(true);
    setError("");
    try {
      const jwt = await getJwt();
      const [res, msgRes, aiRes] = await Promise.all([
        fetch(`${neonFunctionUrl}/admin/newsletter`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }),
        fetch(`${neonFunctionUrl}/admin/messages`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }),
        fetch(`${neonFunctionUrl}/admin/ai/knowledge`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }),
      ]);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Admin access unavailable");
      } else {
        setOwner(data.owner || "");
        if (data.settings) setSettings(data.settings);
        setCampaigns(data.campaigns || []);
        if (data.subscribers) setSubscribers(data.subscribers);
      }
      if (msgRes.ok) {
        const msgData = await msgRes.json();
        setContactRows(msgData.rows || []);
        setUnreadCount(msgData.unreadCount || 0);
      }
      if (aiRes.ok) {
        setAiKnowledge(await aiRes.json());
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const jwt = await getJwt();
      const res = await fetch(`${neonFunctionUrl}/admin/newsletter/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setSettings(data.settings);
      setNotice("Auto-send settings saved.");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function createAndMaybeSend(sendNow: boolean) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const jwt = await getJwt();
      const url = editingId
        ? `${neonFunctionUrl}/admin/newsletter/campaigns/${editingId}`
        : `${neonFunctionUrl}/admin/newsletter/campaigns`;
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          eyebrow,
          subject,
          body,
          cta_label: ctaLabel,
          cta_url: ctaUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (sendNow) {
        const sendRes = await fetch(
          `${neonFunctionUrl}/admin/newsletter/campaigns/${data.campaign.id}/send`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${jwt}`,
            },
            body: JSON.stringify({ includePending }),
          },
        );
        const sendData = await sendRes.json();
        if (!sendRes.ok) throw new Error(sendData.error || "Send failed");
        setNotice(`Newsletter sent to ${sendData.sent} subscribers.`);
      } else {
        setNotice(
          editingId ? "Campaign updated." : "Custom newsletter draft saved.",
        );
      }
      setEditingId(null);
      setEyebrow("Society Dispatch");
      setSubject("");
      setBody("");
      setCtaLabel("Explore Our Programmes →");
      setCtaUrl("");
      await loadAdmin();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(c: Campaign) {
    setEditingId(c.id);
    setEyebrow(c.eyebrow || "Society Dispatch");
    setSubject(c.subject);
    setBody(c.body);
    setCtaLabel(c.cta_label || "Explore Our Programmes →");
    setCtaUrl(c.cta_url || "");
    setNotice(`Editing campaign #${c.id}`);
  }

  async function deleteCampaign(id: number) {
    if (!confirm("Delete this newsletter campaign?")) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const jwt = await getJwt();
      const res = await fetch(
        `${neonFunctionUrl}/admin/newsletter/campaigns/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${jwt}` },
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      if (editingId === id) setEditingId(null);
      setNotice(`Campaign #${id} deleted.`);
      await loadAdmin();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  async function sendCampaign(id: number) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const jwt = await getJwt();
      const res = await fetch(
        `${neonFunctionUrl}/admin/newsletter/campaigns/${id}/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${jwt}`,
          },
          body: JSON.stringify({ includePending }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");
      setNotice(`Campaign #${id} sent to ${data.sent} subscribers.`);
      await loadAdmin();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Send failed");
    } finally {
      setBusy(false);
    }
  }

  async function markMessageRead(id: number) {
    setBusy(true);
    try {
      const jwt = await getJwt();
      const res = await fetch(`${neonFunctionUrl}/admin/messages/${id}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.ok) await loadAdmin();
    } finally {
      setBusy(false);
    }
  }

  async function deleteMessage(id: number) {
    if (!confirm("Delete this contact message?")) return;
    setBusy(true);
    try {
      const jwt = await getJwt();
      const res = await fetch(`${neonFunctionUrl}/admin/messages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (res.ok) await loadAdmin();
    } finally {
      setBusy(false);
    }
  }

  async function syncAiKnowledge() {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const jwt = await getJwt();
      const res = await fetch(`${neonFunctionUrl}/admin/ai/sync`, {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      setNotice(
        `Knowledge synced: +${data.discovered} new, ~${data.updated} updated, -${data.removed} removed, ${data.unchanged} unchanged.`,
      );
      await loadAdmin();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="surface">
        <small role="status">Loading Owner Newsletter Manager…</small>
      </div>
    );
  }
  if (error && !owner) {
    return (
      <div className="surface">
        <div className="neonAlert err" role="alert">
          <Lock size={16} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="metrics">
        <div>
          <small>Active Subscribers</small>
          <strong>{subscribers.active}</strong>
        </div>
        <div>
          <small>Total Readers</small>
          <strong>{subscribers.total}</strong>
        </div>
        <div>
          <small>Auto-Send Welcome</small>
          <strong>{settings.auto_send_welcome ? "On" : "Off"}</strong>
        </div>
        <div>
          <small>Campaigns</small>
          <strong>{campaigns.length}</strong>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "14px",
        }}
      >
        <button
          type="button"
          className={"neonBellBtn " + (unreadCount > 0 ? "hasUnread" : "")}
          onClick={() => setShowInbox(!showInbox)}
        >
          <Bell size={16} />
          <span>Contact Messages</span>
          {unreadCount > 0 && (
            <span className="neonBadgeCount">{unreadCount}</span>
          )}
        </button>
      </div>

      {showInbox && (
        <div className="surface">
          <div className="neonCardHeader">
            <h3>
              <Bell size={18} /> Contact Form Inbox
            </h3>
            <span className="neonPill">
              {unreadCount} unread · {contactRows.length} total
            </span>
          </div>
          {contactRows.length === 0 ? (
            <small>No contact form submissions yet.</small>
          ) : (
            <div className="neonList">
              {contactRows.map((m) => (
                <article
                  key={m.id}
                  className={"neonMsgCard " + (!m.read_at ? "unread" : "")}
                >
                  <div className="neonMsgTop">
                    <div>
                      <strong>{m.name}</strong>{" "}
                      <a
                        href={`mailto:${m.email}`}
                        style={{ color: "#124938", fontSize: "14px" }}
                      >
                        &lt;{m.email}&gt;
                      </a>
                      {m.phone && (
                        <>
                          {" "}
                          ·{" "}
                          <a
                            href={`tel:${m.phone}`}
                            style={{ color: "#124938", fontSize: "14px" }}
                          >
                            {m.phone}
                          </a>
                        </>
                      )}
                      <small>
                        {new Date(m.created).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}{" "}
                        IST
                      </small>
                    </div>
                    <span className={"neonPill " + (!m.read_at ? "live" : "")}>
                      {m.read_at ? "Read" : "New"}
                    </span>
                  </div>
                  <p className="neonMsgBody">{m.body}</p>
                  <div className="neonActions">
                    <a
                      className="solid"
                      href={`mailto:${m.email}?subject=${encodeURIComponent(
                        "Re: Your message to Mata Amar Kaur Charitable Society (Regd.)",
                      )}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "9px 14px",
                        borderRadius: "9px",
                        textDecoration: "none",
                      }}
                    >
                      <Mail size={14} /> Reply to Donor
                    </a>
                    {!m.read_at && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => markMessageRead(m.id)}
                      >
                        <Check size={14} /> Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteMessage(m.id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {notice && (
        <div className="neonAlert ok" role="status">
          <CheckCircle2 size={16} />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="neonAlert err" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="neonGrid">
        <div className="surface">
          <div className="neonCardHeader">
            <h3>
              <Settings size={18} /> Auto-Send Settings
            </h3>
            <span className="neonPill">
              <Users size={13} /> {owner}
            </span>
          </div>
          <form onSubmit={saveSettings}>
            <label className="neonCheck">
              <input
                type="checkbox"
                checked={settings.auto_send_welcome}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    auto_send_welcome: e.target.checked,
                  })
                }
              />
              Automatically send welcome newsletter on subscribe
            </label>
            <div className="neonField">
              <label htmlFor="welcome-eyebrow">Header Badge</label>
              <input
                id="welcome-eyebrow"
                type="text"
                placeholder="Welcome to Dhanoa Welfare"
                value={settings.eyebrow}
                onChange={(e) =>
                  setSettings({ ...settings, eyebrow: e.target.value })
                }
              />
            </div>
            <div className="neonField">
              <label htmlFor="welcome-subj">Welcome Subject</label>
              <input
                id="welcome-subj"
                type="text"
                placeholder="Welcome newsletter subject"
                value={settings.welcome_subject}
                onChange={(e) =>
                  setSettings({ ...settings, welcome_subject: e.target.value })
                }
                required
              />
            </div>
            <div className="neonField">
              <label htmlFor="welcome-body">Welcome Message</label>
              <textarea
                id="welcome-body"
                placeholder="Welcome newsletter body"
                rows={4}
                value={settings.welcome_body}
                onChange={(e) =>
                  setSettings({ ...settings, welcome_body: e.target.value })
                }
                required
              />
            </div>
            <div className="neonField">
              <label htmlFor="welcome-cta">
                Button Label &amp; Link (optional)
              </label>
              <input
                id="welcome-cta"
                type="text"
                placeholder="Confirm & Visit Website →"
                value={settings.cta_label}
                onChange={(e) =>
                  setSettings({ ...settings, cta_label: e.target.value })
                }
              />
              <input
                type="url"
                placeholder="http://localhost:5173/work (defaults to confirm link)"
                value={settings.cta_url}
                onChange={(e) =>
                  setSettings({ ...settings, cta_url: e.target.value })
                }
              />
            </div>
            <div className="neonActions">
              <button className="solid" type="submit" disabled={busy}>
                <Save size={16} /> Save Settings
              </button>
            </div>
          </form>
        </div>

        <div className="surface">
          <div className="neonCardHeader">
            <h3>
              <Mail size={18} /> Custom Newsletter
            </h3>
            <span className="neonPill">Brevo</span>
          </div>
          <div className="neonField">
            <label htmlFor="camp-eyebrow">Header Badge</label>
            <input
              id="camp-eyebrow"
              type="text"
              placeholder="Society Dispatch"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
            />
          </div>
          <div className="neonField">
            <label htmlFor="camp-subj">Subject</label>
            <input
              id="camp-subj"
              type="text"
              placeholder="Monthly society update…"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="neonField">
            <label htmlFor="camp-body">Message Body</label>
            <textarea
              id="camp-body"
              placeholder="Write your newsletter update here…"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div className="neonField">
            <label htmlFor="camp-cta">Button Label &amp; Link (optional)</label>
            <input
              id="camp-cta"
              type="text"
              placeholder="Explore Our Programmes →"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
            />
            <input
              type="url"
              placeholder="http://localhost:5173/giving (defaults to site home)"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
            />
          </div>
          <label className="neonCheck">
            <input
              type="checkbox"
              checked={includePending}
              onChange={(e) => setIncludePending(e.target.checked)}
            />
            Include unconfirmed subscribers when sending
          </label>
          <div className="neonActions">
            <button
              type="button"
              disabled={busy || !subject.trim() || !body.trim()}
              onClick={() => createAndMaybeSend(false)}
            >
              <FileText size={16} />{" "}
              {editingId ? "Update Campaign" : "Save Draft"}
            </button>
            <button
              className="solid"
              type="button"
              disabled={busy || !subject.trim() || !body.trim()}
              onClick={() => createAndMaybeSend(true)}
            >
              <Send size={16} /> {editingId ? "Update & Send" : "Create & Send"}
            </button>
            {editingId && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEditingId(null);
                  setEyebrow("Society Dispatch");
                  setSubject("");
                  setBody("");
                  setCtaLabel("Explore Our Programmes →");
                  setCtaUrl("");
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {campaigns.length > 0 && (
        <div className="surface">
          <div className="neonCardHeader">
            <h3>
              <FileText size={18} /> Campaign History
            </h3>
            <span className="neonPill">{campaigns.length} saved</span>
          </div>
          <ul className="neonList">
            {campaigns.map((c) => (
              <li className="neonListItem" key={c.id}>
                <div>
                  <strong>{c.subject}</strong>
                  <small>
                    {c.status === "sent"
                      ? `Sent to ${c.sent_count} subscribers`
                      : "Draft · ready to send"}
                  </small>
                </div>
                <div className="neonActions">
                  <span className="neonPill">{c.status}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startEdit(c)}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  {c.status === "draft" && (
                    <button
                      className="solid"
                      type="button"
                      disabled={busy}
                      onClick={() => sendCampaign(c.id)}
                    >
                      <Send size={14} /> Send Now
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteCampaign(c.id)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {aiKnowledge && (
        <div className="surface">
          <div className="neonCardHeader">
            <h3>
              <Database size={18} /> FuseAi Knowledge Engine
            </h3>
            <div className="neonActions" style={{ marginTop: 0 }}>
              <span className="neonPill">
                {aiKnowledge.overview.indexedSources} sources ·{" "}
                {aiKnowledge.overview.totalChunks} chunks
              </span>
              <button
                className="solid"
                type="button"
                disabled={busy}
                onClick={syncAiKnowledge}
              >
                <RefreshCw size={14} /> Sync Knowledge Base
              </button>
            </div>
          </div>
          <div className="metrics" style={{ marginBottom: "14px" }}>
            <div>
              <small>Indexed Sources</small>
              <strong>{aiKnowledge.overview.indexedSources}</strong>
            </div>
            <div>
              <small>Knowledge Chunks</small>
              <strong>{aiKnowledge.overview.totalChunks}</strong>
            </div>
            <div>
              <small>Avg Retrieval</small>
              <strong>{aiKnowledge.health.avg_retrieval_ms} ms</strong>
            </div>
            <div>
              <small>Failed / Pending</small>
              <strong>
                {aiKnowledge.overview.failedSources} /{" "}
                {aiKnowledge.overview.pendingSources}
              </strong>
            </div>
          </div>
          {aiKnowledge.overview.lastSync && (
            <small style={{ marginBottom: "10px", display: "block" }}>
              Last synced:{" "}
              {new Date(aiKnowledge.overview.lastSync).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST · 7d queries: {aiKnowledge.health.total_queries} (errors:{" "}
              {aiKnowledge.health.failed_queries})
            </small>
          )}
          <ul className="neonList">
            {aiKnowledge.sources.slice(0, 8).map((s) => (
              <li className="neonListItem" key={s.source_id}>
                <div>
                  <strong>{s.title}</strong>
                  <small>
                    {s.url} · {s.classification} · v{s.version}
                  </small>
                </div>
                <span className="neonPill">{s.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function NeonAuthAndAi() {
  const session = authClient ? authClient.useSession() : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [summary, setSummary] = useState("");
  const [aiError, setAiError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!authClient) return null;

  const user = session?.data?.user;

  async function handleSignIn(mode: "signin" | "signup") {
    if (!authClient) return;
    setBusy(true);
    setAuthMsg("");
    try {
      const res =
        mode === "signup"
          ? await authClient.signUp.email({
              email,
              password,
              name: email.split("@")[0] || "Staff",
            })
          : await authClient.signIn.email({ email, password });
      if (res.error) setAuthMsg(res.error.message || "Auth failed");
      else {
        clearAuthTokenCache();
        window.dispatchEvent(new window.Event("neon-auth-changed"));
      }
    } catch (e: unknown) {
      setAuthMsg(e instanceof Error ? e.message : "Auth failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleSummarize() {
    if (!authClient || !neonFunctionUrl) return;
    setBusy(true);
    setAiError("");
    setSummary("");
    try {
      const tok = await authClient.token();
      const jwt = tok.data?.token;
      if (!jwt) {
        setAiError("Could not obtain Neon Auth JWT.");
        return;
      }
      const res = await fetch(`${neonFunctionUrl}/ai/summarize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          prompt:
            "Dhanoa Welfare Society supports rural classrooms, student scholarships, tree planting, and household relief in Punjab.",
        }),
      });
      const body = (await res.json()) as {
        summary?: string;
        error?: string;
        unavailable_reason?: string;
      };
      if (!res.ok) {
        setAiError(
          body.unavailable_reason
            ? `${body.error} (${body.unavailable_reason})`
            : body.error || "AI request failed",
        );
      } else {
        setSummary(body.summary || "");
      }
    } catch (e: unknown) {
      setAiError(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {user ? (
        <>
          <div className="surface">
            <div className="neonCardHeader">
              <h3>
                <Lock size={18} /> Owner Session
              </h3>
              <span className="neonPill live">{user.email}</span>
            </div>
            <div className="neonActions">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  clearAuthTokenCache();
                  await authClient?.signOut();
                  window.dispatchEvent(new window.Event("neon-auth-changed"));
                }}
              >
                <LogOut size={16} /> Sign out
              </button>
              {neonFunctionUrl && (
                <button type="button" disabled={busy} onClick={handleSummarize}>
                  <Sparkles size={16} /> AI Gateway Summary
                </button>
              )}
            </div>
            {summary && (
              <div className="neonAlert ok" style={{ marginTop: "12px" }}>
                <Sparkles size={16} />
                <span>{summary}</span>
              </div>
            )}
            {aiError && (
              <div
                className="neonAlert err"
                role="alert"
                style={{ marginTop: "12px" }}
              >
                <AlertCircle size={16} />
                <span>{aiError}</span>
              </div>
            )}
          </div>
          {neonFunctionUrl && <OwnerNewsletterAdmin />}
        </>
      ) : (
        <div className="surface neonAuthBox">
          <div className="neonCardHeader">
            <h3>
              <Lock size={18} /> Owner Sign-In
            </h3>
            <span className="neonPill">Neon Auth</span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSignIn("signin");
            }}
          >
            <div className="neonField">
              <label htmlFor="neon-email">Email</label>
              <input
                id="neon-email"
                type="email"
                placeholder="hakikatsingh099@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="neonField">
              <label htmlFor="neon-pass">Password</label>
              <input
                id="neon-pass"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {authMsg && (
              <div className="neonAlert err" role="alert">
                <AlertCircle size={16} />
                <span>{authMsg}</span>
              </div>
            )}
            <div className="neonActions">
              <button className="solid" type="submit" disabled={busy}>
                Sign in
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSignIn("signup")}
              >
                Create account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function NeonPanel() {
  if (__OFFLINE__ || (!authClient && !realtimeClient && !neonFunctionUrl)) {
    return null;
  }

  return (
    <section className="neonSection" aria-label="Neon Services">
      <div className="neonHeader">
        <div className="neonHeaderTitle">
          <h2>Operations &amp; Newsletter Suite</h2>
        </div>
        <span className="neonPill">Neon · Brevo · Realtime</span>
      </div>
      <NeonAuthAndAi />
      {realtimeClient && neonFunctionUrl && (
        <div className="surface">
          <RealtimeProvider client={realtimeClient}>
            <LiveArticlesList />
          </RealtimeProvider>
        </div>
      )}
    </section>
  );
}
