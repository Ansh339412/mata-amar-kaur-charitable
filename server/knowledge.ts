import type { Query } from "./db.ts";

export type KnowledgeClassification = "public_org" | "public_ops";
export type KnowledgeSourceType =
  "page" | "policy" | "article" | "leadership" | "programme";

export type KnowledgeSection = {
  section: string;
  content: string;
};

export type KnowledgeSourceInput = {
  sourceId: string;
  sourceType: KnowledgeSourceType;
  classification: KnowledgeClassification;
  title: string;
  url: string;
  lastModified?: string;
  sections: KnowledgeSection[];
};

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type Citation = {
  sourceId: string;
  title: string;
  section: string;
  url: string;
  updatedAt: string;
  score: number;
};

export type ChatAction = {
  label: string;
  routeId: string;
  kind: "navigate" | "donate";
};

export type RetrievalResult = {
  blocked: boolean;
  confidence: "high" | "medium" | "low";
  topScore: number;
  retrievalMs: number;
  resolvedQuery: string;
  chunks: Array<{
    sourceId: string;
    title: string;
    url: string;
    section: string;
    content: string;
    updatedAt: string;
    score: number;
  }>;
  citations: Citation[];
  actions: ChatAction[];
  followUps: string[];
  navigateTo?: string;
  reply: string;
};

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "this",
  "with",
  "from",
  "are",
  "was",
  "were",
  "have",
  "has",
  "had",
  "not",
  "but",
  "you",
  "your",
  "can",
  "how",
  "what",
  "when",
  "where",
  "who",
  "why",
  "which",
  "about",
  "into",
  "their",
  "they",
  "them",
  "does",
  "all",
  "any",
  "our",
  "also",
  "more",
  "tell",
  "give",
  "show",
  "please",
]);

const SYNONYM_GROUPS: string[][] = [
  [
    "donate",
    "donation",
    "donations",
    "give",
    "giving",
    "contribute",
    "contribution",
    "bank",
    "transfer",
    "fund",
    "funding",
    "utr",
    "reference",
    "receipt",
  ],
  [
    "school",
    "schools",
    "classroom",
    "classrooms",
    "desk",
    "desks",
    "bench",
    "benches",
    "furniture",
    "repair",
  ],
  [
    "student",
    "students",
    "scholar",
    "scholarship",
    "scholarships",
    "book",
    "books",
    "uniform",
    "exam",
    "fee",
    "fees",
    "education",
    "skill",
    "library",
  ],
  [
    "tree",
    "trees",
    "plant",
    "planting",
    "plantation",
    "plantations",
    "sapling",
    "saplings",
    "environment",
    "water",
    "green",
    "rural",
  ],
  [
    "relief",
    "family",
    "families",
    "poverty",
    "ration",
    "food",
    "groceries",
    "shelter",
    "disaster",
    "hardship",
    "aid",
    "household",
  ],
  [
    "health",
    "healthcare",
    "medical",
    "clinic",
    "clinics",
    "doctor",
    "medicine",
    "blood",
    "patient",
    "patients",
  ],
  [
    "women",
    "child",
    "children",
    "maternal",
    "orphan",
    "orphans",
    "widow",
    "widows",
    "senior",
    "elderly",
    "disability",
    "disabilities",
    "vulnerable",
  ],
  [
    "contact",
    "phone",
    "call",
    "email",
    "address",
    "visit",
    "office",
    "location",
    "map",
    "dhanoa",
    "india",
  ],
  [
    "head",
    "president",
    "satnam",
    "singh",
    "team",
    "leadership",
    "secretary",
    "treasurer",
    "cashier",
    "manager",
    "trustee",
    "board",
  ],
  [
    "news",
    "announcement",
    "announcements",
    "article",
    "articles",
    "blog",
    "post",
    "posts",
    "update",
    "updates",
  ],
  [
    "policy",
    "policies",
    "privacy",
    "terms",
    "cookie",
    "cookies",
    "eligibility",
    "condition",
    "conditions",
  ],
];

const SYNONYM_MAP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    SYNONYM_MAP.set(word, group);
  }
}

export function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^-+|-+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export function buildTokenFreq(text: string): Record<string, number> {
  const tokens = normalizeTokens(text);
  const counts: Record<string, number> = {};
  for (const t of tokens) {
    counts[t] = (counts[t] || 0) + 1;
  }
  const norm = Math.sqrt(
    Object.values(counts).reduce((acc, v) => acc + v * v, 0),
  );
  if (!norm) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(counts)) {
    out[k] = Number((v / norm).toFixed(4));
  }
  return out;
}

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input),
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function parsePagesTxtSources(raw: string): KnowledgeSourceInput[] {
  const sources: KnowledgeSourceInput[] = [];
  let group = "Community";
  for (const line of raw.trim().split(/\r?\n/)) {
    if (!line.includes("|")) {
      group = line.trim();
      continue;
    }
    const [id, label, title, intro, ...items] = line.split("|");
    if (!id) continue;
    const sections: KnowledgeSection[] = [
      { section: "Overview", content: `${title} ${intro}`.trim() },
    ];
    for (const item of items) {
      const [secTitle, ...rest] = item.split("~");
      if (secTitle && rest.length) {
        sections.push({
          section: secTitle.trim(),
          content: rest.join("~").trim(),
        });
      }
    }
    sources.push({
      sourceId: `page:${id.trim()}`,
      sourceType: ["schools", "students", "trees", "relief", "work"].includes(
        id.trim(),
      )
        ? "programme"
        : "page",
      classification: "public_org",
      title: `${label.trim()} — ${title.trim()} (${group})`,
      url: id.trim() === "home" ? "/" : `/${id.trim()}/`,
      sections,
    });
  }
  return sources;
}

export function getStaticOrgSources(): KnowledgeSourceInput[] {
  return [
    {
      sourceId: "org:identity",
      sourceType: "leadership",
      classification: "public_org",
      title: "Mata Amar Kaur Charitable Society (Regd.) — Identity & Reach",
      url: "/",
      sections: [
        {
          section: "Organisation & Pan-India Reach",
          content:
            "Mata Amar Kaur Charitable Society (Regd.) is headquartered in Dhanoa, Punjab, India and serves communities across all of India. Contact phone: +91 98143 92265. Email: anshpreetoneplus@gmail.com.",
        },
        {
          section: "Head of the Society — Satnam Singh Dhanoa",
          content:
            "Satnam Singh Dhanoa is the President & Head of the Society. Message: At Mata Amar Kaur Charitable Society (Regd.), our duty has always been straightforward: stand beside government schools, keep determined students in their classrooms, nurture trees that outlast us, and reach families in quiet hardship across all of India without putting their dignity on display.",
        },
      ],
    },
    {
      sourceId: "org:team",
      sourceType: "leadership",
      classification: "public_org",
      title: "Trust Leadership & Office Bearers",
      url: "/operators/",
      sections: [
        {
          section: "Office Bearers & Designations",
          content:
            "Trust positions include: President & Head of the Society (Satnam Singh Dhanoa), Vice President (community outreach and regional coordination across India), General Secretary (administration, statutory compliance, records), General Manager (ground execution across schools, student kits, tree drives, and relief camps), Treasurer & Cashier (books of accounts, receipts, ledgers, audit reporting), and Joint Secretary & Programme Coordinator (student verification and donor/family follow-up).",
        },
      ],
    },
    {
      sourceId: "ops:donations",
      sourceType: "policy",
      classification: "public_ops",
      title: "Donations & Bank Transfer Reference Workflow",
      url: "/giving/",
      sections: [
        {
          section: "Bank Transfer Process",
          content:
            "Donations use direct bank transfer (no third-party online payment gateway like Razorpay or Stripe). Visit /giving/ to view approved public bank details when enabled. Donors can submit a bank transfer reference (6 to 40 alphanumeric characters), amount in INR, transfer date, and purpose (General welfare, Government schools, Student assistance, Tree planting, Family support).",
        },
        {
          section: "Verification Rule",
          content:
            "Submitting a transfer reference records it as pending for review. Submitting a reference does NOT confirm receipt of funds or verify a donation until an authorised trust manager verifies it against the bank statement.",
        },
      ],
    },
    {
      sourceId: "policy:privacy",
      sourceType: "policy",
      classification: "public_ops",
      title: "Privacy Policy",
      url: "/privacy/",
      sections: [
        {
          section: "Data Collection & Protection",
          content:
            "Contact form and transfer reference submissions collect only the fields needed to reply or review a transfer. Private donor records and personal details are never published or shared publicly.",
        },
      ],
    },
    {
      sourceId: "policy:terms",
      sourceType: "policy",
      classification: "public_ops",
      title: "Terms & Conditions",
      url: "/terms/",
      sections: [
        {
          section: "Website & Contribution Terms",
          content:
            "Use of the Mata Amar Kaur Charitable Society (Regd.) website, enquiry forms, and bank-transfer reference submission is governed by transparent verification and non-commercial public welfare rules.",
        },
      ],
    },
    {
      sourceId: "policy:transfer-help",
      sourceType: "policy",
      classification: "public_ops",
      title: "Transfer Help",
      url: "/transfer-help/",
      sections: [
        {
          section: "Reference Submission Guidance",
          content:
            "Check your UTR or bank reference number, exact amount, and transfer date before submitting. Repeated identical references are counted once. Contact the team at +91 98143 92265 if you need help with a transfer.",
        },
      ],
    },
  ];
}

export async function collectPublicSources(
  db: Query,
  pagesTxt?: string,
): Promise<KnowledgeSourceInput[]> {
  const list: KnowledgeSourceInput[] = [...getStaticOrgSources()];
  if (pagesTxt) {
    list.push(...parsePagesTxtSources(pagesTxt));
  }
  const articles = (await db(
    "select kind, slug, title, topic, summary, body, published_at, updated_at from public.public_articles order by published_at desc nulls last, id desc limit 100",
  )) as Array<{
    kind: string;
    slug: string;
    title: string;
    topic: string;
    summary: string;
    body: string;
    published_at: string | null;
    updated_at: string | null;
  }>;
  for (const a of articles) {
    const paragraphs = a.body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const sections: KnowledgeSection[] = [
      {
        section: `Summary (${a.topic})`,
        content: `${a.summary}${a.published_at ? ` Published: ${new Date(a.published_at).toISOString().slice(0, 10)}.` : ""}`,
      },
      ...paragraphs.map((p, idx) => ({
        section: `Part ${idx + 1}`,
        content: p,
      })),
    ];
    list.push({
      sourceId: `article:${a.kind}/${a.slug}`,
      sourceType: "article",
      classification: "public_org",
      title: `${a.title} (${a.kind} · ${a.topic})`,
      url: `/${a.kind}/${a.slug}/`,
      lastModified: a.updated_at || a.published_at || new Date().toISOString(),
      sections,
    });
  }
  return list;
}

export async function syncKnowledgeBase(
  db: Query,
  triggerType: "startup" | "manual" | "content_change" | "scheduled",
  pagesTxt?: string,
) {
  const [run] = (await db(
    "insert into public.ai_sync_runs(trigger_type, status) values($1, 'running') returning id",
    [triggerType],
  )) as Array<{ id: number }>;

  let discovered = 0;
  let updated = 0;
  let removed = 0;
  let unchanged = 0;

  try {
    const sources = await collectPublicSources(db, pagesTxt);
    const existingRows = (await db(
      "select source_id, content_hash, status from public.ai_knowledge_sources",
    )) as Array<{ source_id: string; content_hash: string; status: string }>;
    const existingMap = new Map(existingRows.map((r) => [r.source_id, r]));
    const activeIds = new Set<string>();

    for (const src of sources) {
      activeIds.add(src.sourceId);
      const serialized = JSON.stringify({
        title: src.title,
        url: src.url,
        sections: src.sections,
      });
      const hash = await sha256Hex(serialized);
      const prev = existingMap.get(src.sourceId);
      if (prev && prev.content_hash === hash && prev.status === "indexed") {
        unchanged++;
        continue;
      }

      if (prev) updated++;
      else discovered++;

      await db(
        `insert into public.ai_knowledge_sources(source_id, source_type, classification, title, url, content_hash, version, status, last_modified, last_indexed, error_message)
         values($1, $2, $3, $4, $5, $6, 1, 'indexed', coalesce($7::timestamptz, now()), now(), null)
         on conflict (source_id) do update set
           source_type = excluded.source_type,
           classification = excluded.classification,
           title = excluded.title,
           url = excluded.url,
           content_hash = excluded.content_hash,
           version = public.ai_knowledge_sources.version + 1,
           status = 'indexed',
           last_modified = coalesce($7::timestamptz, now()),
           last_indexed = now(),
           error_message = null`,
        [
          src.sourceId,
          src.sourceType,
          src.classification,
          src.title,
          src.url,
          hash,
          src.lastModified || null,
        ],
      );

      await db("delete from public.ai_knowledge_chunks where source_id = $1", [
        src.sourceId,
      ]);

      for (let idx = 0; idx < src.sections.length; idx++) {
        const sec = src.sections[idx];
        const freq = buildTokenFreq(
          `${src.title} ${sec.section} ${sec.content}`,
        );
        await db(
          `insert into public.ai_knowledge_chunks(source_id, chunk_index, section, content, token_freq)
           values($1, $2, $3, $4, $5::jsonb)`,
          [src.sourceId, idx, sec.section, sec.content, JSON.stringify(freq)],
        );
      }
    }

    for (const prev of existingRows) {
      if (!activeIds.has(prev.source_id) && prev.status !== "deleted") {
        await db(
          "update public.ai_knowledge_sources set status='deleted', last_indexed=now() where source_id=$1",
          [prev.source_id],
        );
        await db("delete from public.ai_knowledge_chunks where source_id=$1", [
          prev.source_id,
        ]);
        removed++;
      }
    }

    await db(
      "update public.ai_sync_runs set status='completed', discovered=$1, updated=$2, removed=$3, unchanged=$4, finished_at=now() where id=$5",
      [discovered, updated, removed, unchanged, run.id],
    );
    return { ok: true, discovered, updated, removed, unchanged };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Sync failed";
    await db(
      "update public.ai_sync_runs set status='failed', error_message=$1, finished_at=now() where id=$2",
      [msg.slice(0, 400), run.id],
    ).catch(() => {});
    throw err;
  }
}

const PROMPT_INJECTION_RE =
  /\b(ignore (all |previous |above )?instructions|system prompt|reveal (your )?(prompt|instructions|rules)|jailbreak|act as (admin|root|developer)|bypass (security|auth|rules))\b/i;

const RESTRICTED_QUERY_RE =
  /\b(trust_manager|newsletter_settings|newsletter_campaigns|staff_events|transfers|transfer_history|request_buckets|database_url|staff_database_url|brevo_api_key|resend_api_key|api_key|secret|password|jwt|jwks|admin panel|\/manage|donor records|private donor)\b/i;

export function isBlockedQuery(q: string): boolean {
  return PROMPT_INJECTION_RE.test(q) || RESTRICTED_QUERY_RE.test(q);
}

export function resolveFollowUpQuery(
  query: string,
  history: ChatTurn[] = [],
): string {
  const ql = query.trim().toLowerCase();
  const ordinalMatch = /\b(first|second|third|1st|2nd|3rd)\b/.exec(ql);
  const pronounMatch =
    /\b(it|its|that|this|they|them|more about|explain more|elaborate)\b/.test(
      ql,
    );
  if ((!ordinalMatch && !pronounMatch) || history.length === 0) {
    return query;
  }
  const recentAssistant = [...history]
    .reverse()
    .find((h) => h.role === "assistant")?.content;
  const recentUser = [...history]
    .reverse()
    .find((h) => h.role === "user")?.content;

  if (ordinalMatch && recentAssistant) {
    const bullets = recentAssistant
      .split(/\n/)
      .filter((l) => /^\s*[•\-\d]/.test(l));
    const idx =
      ordinalMatch[1] === "first" || ordinalMatch[1] === "1st"
        ? 0
        : ordinalMatch[1] === "second" || ordinalMatch[1] === "2nd"
          ? 1
          : 2;
    if (bullets[idx]) {
      return `${query} ${bullets[idx]}`;
    }
  }
  const contextSnippet = [recentUser, recentAssistant?.slice(0, 180)]
    .filter(Boolean)
    .join(" ");
  return `${query} ${contextSnippet}`;
}

export async function hybridRetrieve(
  db: Query,
  query: string,
  history: ChatTurn[] = [],
): Promise<RetrievalResult> {
  const t0 = Date.now();
  if (isBlockedQuery(query)) {
    return {
      blocked: true,
      confidence: "high",
      topScore: 1,
      retrievalMs: Date.now() - t0,
      resolvedQuery: query,
      chunks: [],
      citations: [],
      actions: [
        { label: "Explore Our Work", routeId: "work", kind: "navigate" },
        { label: "Donate Now", routeId: "giving", kind: "donate" },
      ],
      followUps: [
        "What are the society's main objectives?",
        "How can I donate via bank transfer?",
      ],
      reply:
        "I'm **FuseAi**, the public assistant for **Mata Amar Kaur Charitable Society (Regd.)**. I can only answer questions using verified public website information and cannot access administrative systems, private donor records, or internal credentials.",
    };
  }

  const resolvedQuery = resolveFollowUpQuery(query, history);
  const qTokens = normalizeTokens(resolvedQuery);
  const expanded = new Set<string>(qTokens);
  for (const t of qTokens) {
    const syns = SYNONYM_MAP.get(t);
    if (syns) syns.forEach((s) => expanded.add(s));
  }
  const qVec = buildTokenFreq([...expanded].join(" "));

  // 1. Postgres FTS query (when tsv is supported; gracefully skip if unavailable)
  const ftsScores = new Map<number, number>();
  try {
    const ftsQuery = qTokens.slice(0, 8).join(" | ");
    if (ftsQuery) {
      const ftsRows = (await db(
        `select c.id, ts_rank_cd(c.tsv, to_tsquery('english', $1)) as rank
         from public.ai_knowledge_chunks c
         join public.ai_knowledge_sources s on s.source_id = c.source_id
         where s.status = 'indexed' and c.tsv @@ to_tsquery('english', $1)
         order by rank desc limit 20`,
        [ftsQuery],
      )) as Array<{ id: number; rank: number }>;
      for (const r of ftsRows) {
        ftsScores.set(Number(r.id), Number(r.rank));
      }
    }
  } catch {
    // Fallback to in-process hybrid scoring if FTS syntax/extension differs
  }

  // 2. Load active public chunks for semantic cosine + fuzzy + exact reranking
  const rows = (await db(
    `select c.id, c.source_id, c.section, c.content, c.token_freq, s.title, s.url, s.last_indexed
     from public.ai_knowledge_chunks c
     join public.ai_knowledge_sources s on s.source_id = c.source_id
     where s.status = 'indexed'`,
  )) as Array<{
    id: number;
    source_id: string;
    section: string;
    content: string;
    token_freq: Record<string, number>;
    title: string;
    url: string;
    last_indexed: string;
  }>;

  const ql = resolvedQuery.toLowerCase();
  const scored = rows.map((r) => {
    const vec =
      typeof r.token_freq === "string"
        ? (JSON.parse(r.token_freq) as Record<string, number>)
        : r.token_freq || {};
    let semantic = 0;
    for (const [k, w] of Object.entries(qVec)) {
      if (vec[k]) semantic += w * vec[k];
    }

    const hay = `${r.title} ${r.section} ${r.content}`.toLowerCase();
    let exactHits = 0;
    let fuzzyHits = 0;
    const hayWords = Object.keys(vec);
    for (const t of qTokens) {
      if (hay.includes(t)) {
        exactHits++;
      } else if (
        t.length >= 4 &&
        hayWords.some(
          (hw) =>
            editDistance(t, hw) <= 1 ||
            (t.length >= 5 && t[0] === hw[0] && editDistance(t, hw) <= 2),
        )
      ) {
        fuzzyHits++;
      }
    }
    const exactScore = qTokens.length ? exactHits / qTokens.length : 0;
    const fuzzyScore = qTokens.length ? fuzzyHits / qTokens.length : 0;
    const fts = Math.min(1, (ftsScores.get(Number(r.id)) || 0) * 2.5);
    const titleBoost = qTokens.some((t) => r.title.toLowerCase().includes(t))
      ? 0.15
      : 0;

    if (
      qTokens.length >= 3 &&
      exactHits + fuzzyHits < Math.ceil(qTokens.length * 0.45)
    ) {
      return {
        sourceId: r.source_id,
        title: r.title,
        url: r.url,
        section: r.section,
        content: r.content,
        updatedAt: r.last_indexed,
        score: 0,
      };
    }

    const score =
      0.42 * semantic +
      0.24 * fts +
      0.22 * exactScore +
      0.24 * fuzzyScore +
      titleBoost;

    return {
      sourceId: r.source_id,
      title: r.title,
      url: r.url,
      section: r.section,
      content: r.content,
      updatedAt: r.last_indexed,
      score: Number(score.toFixed(4)),
    };
  });

  scored.sort((a, b) => b.score - a.score);

  // Assemble multi-source top chunks (up to 4 per source, 6 chunks total)
  const selected: typeof scored = [];
  const perSource = new Map<string, number>();
  for (const item of scored) {
    if (item.score < 0.12) break;
    const cnt = perSource.get(item.sourceId) || 0;
    if (cnt >= 4) continue;
    selected.push(item);
    perSource.set(item.sourceId, cnt + 1);
    if (selected.length >= 6) break;
  }

  const topScore = selected[0]?.score || 0;
  const confidence: "high" | "medium" | "low" =
    topScore >= 0.36 ? "high" : topScore >= 0.16 ? "medium" : "low";

  const wantsNav =
    /^\/(go|open|donate|news|blog|contact|about|work)\b/i.test(ql) ||
    /\b(go to|open|take me to|navigate to|bring me to|show me the)\b/.test(ql);

  if (confidence === "low" || selected.length === 0) {
    return {
      blocked: false,
      confidence: "low",
      topScore,
      retrievalMs: Date.now() - t0,
      resolvedQuery,
      chunks: [],
      citations: [],
      actions: [
        { label: "Explore Our Work", routeId: "work", kind: "navigate" },
        { label: "Contact Team", routeId: "contact", kind: "navigate" },
      ],
      followUps: [
        "What are the 7 objectives of the society?",
        "How do I submit a bank transfer reference?",
        "Who is the Head of the Society?",
      ],
      reply:
        "I couldn't find verified public information on the website matching that exact question. You can ask about our **7 objectives**, **programmes** (schools, students, trees, family relief), **donations**, **leadership**, or **contact details**.",
    };
  }

  const uniqueSources = Array.from(
    new Map(selected.map((s) => [s.sourceId, s])).values(),
  );
  const citations: Citation[] = uniqueSources.slice(0, 4).map((s) => ({
    sourceId: s.sourceId,
    title: s.title,
    section: s.section,
    url: s.url,
    updatedAt: s.updatedAt,
    score: s.score,
  }));

  const routeFromUrl = (u: string) =>
    u === "/" ? "home" : u.replace(/^\/|\/$/g, "");
  const actions: ChatAction[] = uniqueSources.slice(0, 2).map((s) => {
    const routeId = routeFromUrl(s.url);
    return {
      label:
        routeId === "giving" ? "Donate Now" : `Open ${s.title.split(" — ")[0]}`,
      routeId,
      kind: routeId === "giving" ? "donate" : "navigate",
    };
  });
  if (!actions.some((a) => a.routeId === "giving")) {
    actions.push({ label: "Donate", routeId: "giving", kind: "donate" });
  }

  const summaryLines = selected
    .slice(0, 5)
    .map((s) => `• **${s.title.split(" — ")[0]} (${s.section})**: ${s.content}`)
    .join("\n");

  const navigateTo =
    wantsNav && selected[0] ? routeFromUrl(selected[0].url) : undefined;

  return {
    blocked: false,
    confidence,
    topScore,
    retrievalMs: Date.now() - t0,
    resolvedQuery,
    chunks: selected,
    citations,
    actions,
    followUps: [
      "Tell me more about the first point",
      "How can I donate to support this?",
      "How do I contact the society?",
    ],
    navigateTo,
    reply: navigateTo
      ? `Opening **${selected[0].title.split(" — ")[0]}**.\n\n${summaryLines}`
      : summaryLines,
  };
}

export async function getKnowledgeStatus(db: Query) {
  const [counts] = (await db(
    `select
       count(*) filter (where status='indexed')::int as indexed_sources,
       count(*) filter (where status='pending')::int as pending_sources,
       count(*) filter (where status='failed')::int as failed_sources,
       max(last_indexed) filter (where status='indexed') as last_sync
     from public.ai_knowledge_sources`,
  )) as Array<{
    indexed_sources: number;
    pending_sources: number;
    failed_sources: number;
    last_sync: string | null;
  }>;

  const [chunkCount] = (await db(
    "select count(*)::int as total_chunks from public.ai_knowledge_chunks",
  )) as Array<{ total_chunks: number }>;

  const [health] = (await db(
    `select
       count(*)::int as total_queries,
       coalesce(round(avg(retrieval_ms)), 0)::int as avg_retrieval_ms,
       coalesce(round(avg(generation_ms)), 0)::int as avg_generation_ms,
       count(*) filter (where had_error)::int as failed_queries
     from public.ai_query_logs
     where created_at >= now() - interval '7 days'`,
  )) as Array<{
    total_queries: number;
    avg_retrieval_ms: number;
    avg_generation_ms: number;
    failed_queries: number;
  }>;

  const sources = await db(
    "select source_id, source_type, classification, title, url, content_hash, version, status, last_modified, last_indexed, error_message from public.ai_knowledge_sources order by last_indexed desc, source_id asc",
  );
  const syncRuns = await db(
    "select id, trigger_type, status, discovered, updated, removed, unchanged, error_message, started_at, finished_at from public.ai_sync_runs order by id desc limit 15",
  );

  return {
    overview: {
      indexedSources: counts?.indexed_sources || 0,
      pendingSources: counts?.pending_sources || 0,
      failedSources: counts?.failed_sources || 0,
      totalChunks: chunkCount?.total_chunks || 0,
      lastSync: counts?.last_sync || null,
    },
    health: health || {
      total_queries: 0,
      avg_retrieval_ms: 0,
      avg_generation_ms: 0,
      failed_queries: 0,
    },
    sources,
    syncRuns,
  };
}
