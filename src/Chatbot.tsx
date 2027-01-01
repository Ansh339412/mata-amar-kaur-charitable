import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  HeartHandshake,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { href } from "./data";
import { neonFunctionUrl } from "./neonClient";

type ChatAction = {
  label: string;
  routeId: string;
  kind: "navigate" | "donate";
};

type Citation = {
  sourceId: string;
  title: string;
  section: string;
  url: string;
  updatedAt: string;
  score: number;
};

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  actions?: ChatAction[];
  citations?: Citation[];
  followUps?: string[];
  confidence?: "high" | "medium" | "low";
  retrievalMs?: number;
};

function greetingPhrase() {
  const h = new Date().getHours();
  const timeGreeting =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${timeGreeting}! Welcome to **Mata Amar Kaur Charitable Society (Regd.)**. I'm **FuseAi**—ask me about our programmes across India, leadership, news, or donations, or type \`/donate\` or \`/help\`.`;
}

const WELCOME_MSG: ChatMessage = {
  role: "assistant",
  text: greetingPhrase(),
  actions: [
    { label: "Explore Our Work", routeId: "work", kind: "navigate" },
    { label: "Donate Now", routeId: "giving", kind: "donate" },
    { label: "Latest News", routeId: "news", kind: "navigate" },
  ],
};

const QUICK_PROMPTS = [
  "How can I donate?",
  "Latest news",
  "Open school funding",
  "/help",
];

function formatRichText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line
      .split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
      .map((seg, j) => {
        if (seg.startsWith("**") && seg.endsWith("**")) {
          return <strong key={j}>{seg.slice(2, -2)}</strong>;
        }
        if (seg.startsWith("*") && seg.endsWith("*")) {
          return <em key={j}>{seg.slice(1, -1)}</em>;
        }
        if (seg.startsWith("`") && seg.endsWith("`")) {
          return <code key={j}>{seg.slice(1, -1)}</code>;
        }
        return seg;
      });
    return (
      <p key={i} style={line ? undefined : { height: "6px" }}>
        {parts}
      </p>
    );
  });
}

function offlineAnswer(message: string): {
  reply: string;
  actions: ChatAction[];
  navigateTo?: string;
} {
  const q = message.toLowerCase();
  const wantsNav =
    /\b(go to|open|take me to|navigate to)\b|^\/(donate|go)\b/.test(q);
  if (/school|classroom|desk/.test(q)) {
    return {
      reply:
        "Rural School Funding upgrades village classrooms in Dhanoa with desks, benches, fans, and learning supplies.",
      actions: [
        { label: "School Funding", routeId: "schools", kind: "navigate" },
        { label: "Donate", routeId: "giving", kind: "donate" },
      ],
      navigateTo: wantsNav ? "schools" : undefined,
    };
  }
  if (/student|scholar|book|uniform/.test(q)) {
    return {
      reply:
        "Student Assistance provides textbooks, uniforms, school bags, and exam fee relief to deserving students.",
      actions: [
        { label: "Student Assistance", routeId: "students", kind: "navigate" },
        { label: "Donate", routeId: "giving", kind: "donate" },
      ],
      navigateTo: wantsNav ? "students" : undefined,
    };
  }
  if (/tree|plant|sapling/.test(q)) {
    return {
      reply:
        "Tree Planting Drives plant and nurture native saplings along village roads, schools, and community spaces.",
      actions: [
        { label: "Tree Planting", routeId: "trees", kind: "navigate" },
        { label: "Donate", routeId: "giving", kind: "donate" },
      ],
      navigateTo: wantsNav ? "trees" : undefined,
    };
  }
  if (/relief|family|ration|medical|aid/.test(q)) {
    return {
      reply:
        "Household Family Relief delivers monthly ration kits, medical support, and seasonal aid to vulnerable households.",
      actions: [
        { label: "Family Relief", routeId: "relief", kind: "navigate" },
        { label: "Donate", routeId: "giving", kind: "donate" },
      ],
      navigateTo: wantsNav ? "relief" : undefined,
    };
  }
  if (/donat|give|money|bank|transfer|pay|support/.test(q)) {
    return {
      reply:
        "You can support Mata Amar Kaur Charitable Society via bank transfer on our Donations page, where you can also submit your transfer reference.",
      actions: [
        { label: "Donate Now", routeId: "giving", kind: "donate" },
        { label: "Transfer Help", routeId: "transfer-help", kind: "navigate" },
      ],
      navigateTo: wantsNav ? "giving" : undefined,
    };
  }
  return {
    reply:
      "Ask me about our programmes (Schools, Students, Trees, Family Relief), latest news, how to donate, or type `/help` for commands.",
    actions: [
      { label: "Our Work", routeId: "work", kind: "navigate" },
      { label: "Donate Now", routeId: "giving", kind: "donate" },
    ],
  };
}

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [greetVisible, setGreetVisible] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      if (!__OFFLINE__ && !sessionStorage.getItem("fuseai_welcomed")) {
        sessionStorage.setItem("fuseai_welcomed", "1");
        const delay = document.querySelector("dialog.arrival[open]")
          ? 3100
          : 400;
        const timer = setTimeout(() => {
          setGreetVisible(true);
          setOpen(true);
        }, delay);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, busy, open]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    if (q.toLowerCase() === "/clear") {
      setMessages([WELCOME_MSG]);
      setInput("");
      return;
    }
    const nextHistory = messages.map((m) => ({
      role: m.role,
      content: m.text,
    }));
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const endpoint = neonFunctionUrl
        ? `${neonFunctionUrl}/ai/chat`
        : "/api/ai/chat";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, history: nextHistory }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as {
        reply: string;
        actions?: ChatAction[];
        citations?: Citation[];
        followUps?: string[];
        confidence?: "high" | "medium" | "low";
        retrievalMs?: number;
        navigateTo?: string;
      };
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          actions: data.actions,
          citations: data.citations,
          followUps: data.followUps,
          confidence: data.confidence,
          retrievalMs: data.retrievalMs,
        },
      ]);
      if (data.navigateTo) {
        window.location.assign(href(data.navigateTo));
      }
    } catch {
      const local = offlineAnswer(q);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: local.reply, actions: local.actions },
      ]);
      if (local.navigateTo) {
        window.location.assign(href(local.navigateTo));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chatRoot">
      {open && (
        <section className="chatBox" aria-label="FuseAi Assistant">
          <div className="chatHead">
            <div>
              <strong>
                <Sparkles size={16} /> FuseAi
              </strong>
              <small>Site RAG Assistant · Donations · Navigation</small>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <button
                type="button"
                aria-label="Clear conversation"
                title="Clear chat (/clear)"
                onClick={() => setMessages([WELCOME_MSG])}
              >
                <Trash2 size={16} />
              </button>
              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="chatBody" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={"chatMsg " + m.role}>
                {formatRichText(m.text)}
                {m.role === "assistant" && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "6px",
                    }}
                  >
                    {m.retrievalMs !== undefined ? (
                      <small style={{ color: "#5a746a", fontSize: "11px" }}>
                        {m.confidence} confidence · {m.retrievalMs}ms
                      </small>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      aria-label="Copy response"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.text);
                        setCopiedIdx(i);
                        setTimeout(() => setCopiedIdx(null), 1500);
                      }}
                      style={{
                        background: "transparent",
                        border: 0,
                        color: "#466057",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "11px",
                        padding: "2px 4px",
                      }}
                    >
                      {copiedIdx === i ? (
                        <>
                          <Check size={12} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
                {m.citations && m.citations.length > 0 && (
                  <details style={{ marginTop: "6px", fontSize: "12px" }}>
                    <summary
                      style={{
                        cursor: "pointer",
                        color: "#124938",
                        fontWeight: 700,
                      }}
                    >
                      Sources ({m.citations.length})
                    </summary>
                    <ul style={{ margin: "6px 0 0", paddingLeft: "16px" }}>
                      {m.citations.map((c) => (
                        <li key={c.sourceId + c.section}>
                          <a
                            href={c.url}
                            style={{
                              color: "#124938",
                              textDecoration: "underline",
                            }}
                          >
                            {c.title}
                          </a>{" "}
                          — {c.section}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {m.actions && m.actions.length > 0 && (
                  <div className="chatActions">
                    {m.actions.map((a) => (
                      <a
                        key={a.routeId + a.label}
                        href={href(a.routeId)}
                        className={
                          a.kind === "donate" ? "chatDonate" : "chatNav"
                        }
                      >
                        {a.kind === "donate" ? (
                          <HeartHandshake size={14} />
                        ) : (
                          <ArrowRight size={14} />
                        )}
                        {a.label}
                      </a>
                    ))}
                  </div>
                )}
                {m.followUps &&
                  m.followUps.length > 0 &&
                  i === messages.length - 1 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "4px",
                        marginTop: "8px",
                      }}
                    >
                      {m.followUps.slice(0, 2).map((f) => (
                        <button
                          key={f}
                          type="button"
                          disabled={busy}
                          onClick={() => ask(f)}
                          style={{
                            padding: "4px 8px",
                            borderRadius: "999px",
                            border: "1px solid #dae1d8",
                            background: "#f4f5ef",
                            color: "#173c33",
                            font: "inherit",
                            fontSize: "11px",
                            cursor: "pointer",
                          }}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {busy && (
              <div className="chatMsg assistant">
                <p>Thinking…</p>
              </div>
            )}
          </div>

          <div className="chatChips">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={busy}
                onClick={() => ask(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="chatForm"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              type="text"
              placeholder="Ask anything or type /help, /donate…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              disabled={busy}
            />
            <button
              type="submit"
              aria-label="Send question"
              disabled={busy || !input.trim()}
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      {!open && greetVisible && (
        <div className="chatGreeting" role="status">
          <button
            type="button"
            className="chatGreetingBody"
            onClick={() => {
              setGreetVisible(false);
              setOpen(true);
            }}
          >
            <Sparkles size={15} />
            <span>
              Namaste! I’m <strong>FuseAi</strong> — need help exploring or
              donating?
            </span>
          </button>
          <button
            type="button"
            className="chatGreetingClose"
            aria-label="Dismiss greeting"
            onClick={() => setGreetVisible(false)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <button
        type="button"
        className="chatFab"
        aria-label={open ? "Close FuseAi" : "Open FuseAi"}
        onClick={() => {
          setGreetVisible(false);
          setOpen(!open);
        }}
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span>{open ? "Close" : "Ask FuseAi"}</span>
      </button>
    </div>
  );
}
