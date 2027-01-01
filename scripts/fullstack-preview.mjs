import fs from "node:fs";

const articles = JSON.parse(fs.readFileSync("src/articles.json", "utf8"));
const logoB64 = fs.existsSync("public/logo.jpg")
  ? "data:image/jpeg;base64," +
    fs.readFileSync("public/logo.jpg").toString("base64")
  : "";

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mata Amar Kaur Charitable Society (Regd.) — Full-Stack Preview</title>
  <style>
    :root {
      --ink: #103d33;
      --ink2: #124938;
      --paper: #f4f5ef;
      --card: #ffffff;
      --amber: #fce4b6;
      --gold: #efb04a;
      --muted: #466057;
      --border: #dae1d8;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font: 15px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background: var(--paper); color: var(--ink); }
    header.topbar { background: var(--ink); color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; position: sticky; top: 0; z-index: 40; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { width: 42px; height: 42px; border-radius: 11px; object-fit: cover; }
    .brand strong { display: block; font-size: 16px; }
    .brand small { display: block; font-size: 11px; color: #c9ded5; letter-spacing: 0.08em; text-transform: uppercase; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .tabs button, .btn { padding: 9px 14px; border-radius: 9px; border: 1px solid #becac2; background: #fff; color: var(--ink); font: inherit; font-weight: 700; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
    .tabs button.active { background: var(--amber); border-color: var(--gold); color: #3d2200; }
    .btn.solid { background: var(--ink2); border-color: var(--ink2); color: #fff; }
    .btn.danger { background: #fdecec; border-color: #f5c2c2; color: #8b1e1e; }
    .wrap { max-width: 1140px; margin: 24px auto 80px; padding: 0 18px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 22px; margin-bottom: 18px; }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 18px; }
    .grid4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 18px; }
    .metric { background: #fff; border: 1px solid var(--border); border-radius: 14px; padding: 16px; }
    .metric.hi { background: var(--amber); }
    .metric strong { display: block; font-size: 26px; margin-top: 4px; }
    .pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #edf3ea; border: 1px solid #c9d8cb; color: var(--ink2); }
    .pill.warn { background: #fdecec; border-color: #f5c2c2; color: #8b1e1e; }
    input, textarea, select { width: 100%; padding: 10px 12px; border: 1px solid #becac2; border-radius: 9px; font: inherit; margin-bottom: 10px; background: #fff; color: var(--ink); }
    label { display: block; font-size: 13px; font-weight: 700; color: #36564b; margin-bottom: 4px; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .list { display: flex; flex-direction: column; gap: 10px; }
    .item { border: 1px solid #e2e8e0; border-radius: 12px; padding: 14px; background: #fafbf8; }
    .hero { background: radial-gradient(circle at 75% 30%, #246351, #092c26); color: #fff; border-radius: 20px; padding: 32px; margin-bottom: 20px; }
    .hero h1 { margin: 8px 0 10px; font-size: clamp(24px, 3.4vw, 38px); line-height: 1.15; }
    .chatFab { position: fixed; right: 20px; bottom: 20px; z-index: 60; border-radius: 999px; padding: 12px 18px; background: var(--ink); color: #fff; border: 0; font: inherit; font-weight: 700; cursor: pointer; box-shadow: 0 10px 26px rgba(16,61,51,0.3); }
    .chatBox { position: fixed; right: 20px; bottom: 76px; z-index: 60; width: min(380px, calc(100vw - 24px)); max-height: 520px; background: #fff; border: 1px solid var(--border); border-radius: 16px; box-shadow: 0 18px 44px rgba(16,61,51,0.24); display: none; flex-direction: column; overflow: hidden; }
    .chatBox.open { display: flex; }
    .chatHead { background: var(--ink); color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
    .chatBody { padding: 12px; overflow-y: auto; flex: 1; background: #f8faf6; display: flex; flex-direction: column; gap: 8px; }
    .msg { max-width: 88%; padding: 9px 12px; border-radius: 12px; font-size: 13px; }
    .msg.user { align-self: flex-end; background: var(--ink2); color: #fff; }
    .msg.bot { align-self: flex-start; background: #fff; border: 1px solid var(--border); }
    .chatForm { display: flex; gap: 8px; padding: 10px; border-top: 1px solid var(--border); }
    .chatForm input { margin: 0; }
    .hidden { display: none !important; }
    dialog.arrival { position: fixed; inset: 0; width: 100vw; height: 100dvh; max-width: none; max-height: none; border: 0; margin: 0; background: radial-gradient(circle at 50% 42%, #1d5747 0%, #0b332b 50%, #041915 100%); color: #fff; display: grid; place-items: center; text-align: center; clip-path: circle(150% at 50% 45%); transition: clip-path 0.8s cubic-bezier(0.76,0,0.24,1); z-index: 100; }
    dialog.arrival.leaving { clip-path: circle(0% at 50% 45%); pointer-events: none; }
    pre.code { background: #102a23; color: #e6f4ea; padding: 14px; border-radius: 10px; overflow-x: auto; font-size: 12px; }
  </style>
</head>
<body>
  <dialog class="arrival" id="arrivalDlg">
    <div>
      ${logoB64 ? `<img src="${logoB64}" alt="Logo" style="width:96px;height:96px;border-radius:22px;box-shadow:0 16px 40px rgba(0,0,0,0.4);margin-bottom:16px;" />` : ""}
      <div><span class="pill" style="background:rgba(252,228,182,0.16);border-color:rgba(252,228,182,0.5);color:#fce4b6;">Welcome Aboard</span></div>
      <h1 style="font-size:clamp(28px,5vw,56px);margin:14px 0 8px;">Mata Amar Kaur<br/><span style="color:#c9e265;">Charitable Society (Regd.)</span></h1>
      <p style="color:#c9ded5;margin:0 0 22px;">Education · Environment · Family Relief — Serving Across All of India</p>
      <button class="btn" onclick="closeArrival()">Enter Website →</button>
    </div>
  </dialog>

  <header class="topbar">
    <div class="brand">
      ${logoB64 ? `<img src="${logoB64}" alt="Logo" />` : ""}
      <div>
        <strong>Mata Amar Kaur Charitable Society (Regd.)</strong>
        <small>Full-Stack Preview · Frontend + Backend</small>
      </div>
    </div>
    <div class="tabs">
      <button class="active" onclick="switchTab('public', this)">Public Website</button>
      <button onclick="switchTab('admin', this)">Owner Manager &amp; Backend (<span id="bellCount">1</span>)</button>
      <button onclick="switchTab('arch', this)">API &amp; Architecture</button>
      <button onclick="replayArrival()">Replay Welcome</button>
    </div>
  </header>

  <main class="wrap">
    <div class="card row" style="justify-content:space-between;background:#fffdf5;border-color:#e6c687;">
      <div>
        <strong>Backend Mode:</strong>
        <span id="modeLabel" class="pill">Interactive Sandbox Backend (Works Offline / in ChatGPT)</span>
      </div>
      <div class="row">
        <select id="backendMode" style="width:auto;margin:0;" onchange="changeMode(this.value)">
          <option value="sandbox">Interactive In-Memory Sandbox</option>
          <option value="local">Localhost Backend (http://localhost:8787)</option>
          <option value="neon">Live Neon Functions API</option>
        </select>
        <button class="btn" onclick="checkHealth()">Test /health</button>
      </div>
    </div>

    <!-- TAB 1: PUBLIC WEBSITE -->
    <section id="tab-public">
      <div class="hero">
        <span class="pill" style="background:rgba(252,228,182,0.16);border-color:rgba(252,228,182,0.45);color:#fce4b6;">Based in Dhanoa, Punjab · Serving All of India</span>
        <h1>Practical welfare for schools, students, trees, and families across India.</h1>
        <p style="max-width:680px;color:#d6e7df;">Supporting government classrooms, student expenses, native tree planting, healthcare relief, and dignified household aid.</p>
        <div class="row" style="margin-top:16px;">
          <button class="btn" style="background:#fce4b6;border-color:#efb04a;" onclick="document.getElementById('donateBox').scrollIntoView({behavior:'smooth'})">♥ Donate Now</button>
          <button class="btn" onclick="document.getElementById('contactBox').scrollIntoView({behavior:'smooth'})">Contact &amp; Map</button>
        </div>
      </div>

      <div class="grid2">
        <div class="card">
          <span class="pill">Our Mission</span>
          <h3>Practical support that reaches the ground.</h3>
          <p>To keep education within reach by funding government school classrooms and student expenses, plant and nurture lasting trees, and provide private, dignified relief to families facing hardship across India.</p>
        </div>
        <div class="card" style="background:#103d33;color:#fff;">
          <span class="pill" style="background:rgba(252,228,182,0.16);color:#fce4b6;border-color:rgba(252,228,182,0.4);">Our Vision</span>
          <h3>Dignity, learning, and thriving communities across India.</h3>
          <p style="color:#d6e7df;">An India where every student can complete their schooling without financial barriers, communities care for shared green spaces, and neighbours stand together in times of need.</p>
        </div>
      </div>

      <div class="card">
        <h3>Message from the Head of the Society — Satnam Singh Dhanoa</h3>
        <p>“At Mata Amar Kaur Charitable Society (Regd.), our duty has always been straightforward: stand beside government schools, keep determined students in their classrooms, nurture trees that outlast us, and reach families in quiet hardship across all of India without putting their dignity on display.”</p>
      </div>

      <div class="grid2">
        <div class="card" id="contactBox">
          <h3>Contact Us (With International Phone Codes)</h3>
          <form onsubmit="submitContact(event)">
            <label>Your Name</label>
            <input id="cName" required placeholder="Full name" />
            <label>Email Address</label>
            <input id="cEmail" type="email" required placeholder="you@example.com" />
            <label>Phone (India +91 default, or enter any code)</label>
            <div class="row" style="flex-wrap:nowrap;">
              <input id="cCode" value="+91" list="codes" style="width:100px;flex-shrink:0;" required />
              <input id="cPhone" type="tel" required placeholder="98143 92265" />
            </div>
            <datalist id="codes">
              <option value="+91">India (+91)</option>
              <option value="+1">USA/Canada (+1)</option>
              <option value="+44">UK (+44)</option>
              <option value="+61">Australia (+61)</option>
              <option value="+971">UAE (+971)</option>
            </datalist>
            <label>Message</label>
            <textarea id="cMsg" rows="3" required placeholder="How can we help?"></textarea>
            <button class="btn solid" type="submit">Send Message →</button>
          </form>
          <p id="cStatus"></p>
        </div>

        <div class="card" id="donateBox">
          <h3>Subscribe to Branded Newsletter &amp; Donate</h3>
          <form onsubmit="submitSubscribe(event)">
            <label>Email for Branded Brevo Updates</label>
            <div class="row" style="flex-wrap:nowrap;">
              <input id="sEmail" type="email" required placeholder="reader@example.com" style="margin:0;" />
              <button class="btn solid" type="submit">Subscribe</button>
            </div>
          </form>
          <p id="sStatus"></p>
          <hr style="border:0;border-top:1px solid var(--border);margin:16px 0;" />
          <strong>Live Articles (<span id="artCount">0</span>)</strong>
          <div id="publicArticles" class="list" style="margin-top:10px;"></div>
        </div>
      </div>
    </section>

    <!-- TAB 2: OWNER MANAGER & BACKEND -->
    <section id="tab-admin" class="hidden">
      <div class="grid4">
        <div class="metric hi"><small>Unread Messages</small><strong id="mUnread">1</strong></div>
        <div class="metric"><small>Published Articles</small><strong id="mArts">0</strong></div>
        <div class="metric"><small>Newsletter Campaigns</small><strong id="mCamps">1</strong></div>
        <div class="metric"><small>Auto-Send Welcome</small><strong id="mAuto">On</strong></div>
      </div>

      <div class="grid2">
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:10px;">
            <h3 style="margin:0;">Contact Form Inbox</h3>
            <span class="pill" id="inboxBadge">1 unread</span>
          </div>
          <div id="inboxList" class="list"></div>
        </div>

        <div class="card">
          <h3>Articles &amp; Posts CRUD</h3>
          <form onsubmit="saveArticle(event)">
            <input type="hidden" id="aId" />
            <label>Title</label>
            <input id="aTitle" required placeholder="Article title" />
            <label>Topic &amp; Kind</label>
            <div class="row" style="flex-wrap:nowrap;">
              <input id="aTopic" required placeholder="Education" />
              <select id="aKind"><option value="news">news</option><option value="blog">blog</option></select>
            </div>
            <label>Summary</label>
            <textarea id="aSummary" rows="2" required placeholder="Short summary"></textarea>
            <button class="btn solid" type="submit">Save Article</button>
          </form>
          <div id="adminArticles" class="list" style="margin-top:12px;"></div>
        </div>
      </div>

      <div class="grid2">
        <div class="card">
          <h3>Newsletter Auto-Send Settings (Brevo)</h3>
          <label><input type="checkbox" id="setAuto" checked style="width:auto;margin-right:6px;" /> Automatically send welcome newsletter on subscribe</label>
          <label>Welcome Subject</label>
          <input id="setSubj" value="Welcome to Mata Amar Kaur Charitable Society (Regd.)" />
          <label>Welcome Body</label>
          <textarea id="setBody" rows="3">Thank you for subscribing to Mata Amar Kaur Charitable Society (Regd.) updates across India.</textarea>
          <button class="btn solid" onclick="saveSettings()">Save Settings</button>
          <span id="setMsg"></span>
        </div>

        <div class="card">
          <h3>Custom Newsletter Campaigns (CRUD)</h3>
          <label>Subject</label>
          <input id="campSubj" placeholder="Monthly society update" />
          <label>Message Body</label>
          <textarea id="campBody" rows="3" placeholder="Write campaign message..."></textarea>
          <button class="btn solid" onclick="createCampaign()">Create &amp; Send via Brevo</button>
          <div id="campList" class="list" style="margin-top:12px;"></div>
        </div>
      </div>
    </section>

    <!-- TAB 3: ARCHITECTURE -->
    <section id="tab-arch" class="hidden">
      <div class="card">
        <h3>Full-Stack Architecture &amp; Endpoints</h3>
        <pre class="code">Frontend: React 19 + TypeScript + Tailwind + Vite (src/main.tsx, Front.tsx, Portal.tsx, NeonPanel.tsx, Chatbot.tsx)
Backend:  Hono on Neon Functions (neon-api/index.ts) + Cloudflare Pages Functions (functions/api/*)
Database: Lakebase Postgres (public_articles, trust_manager, messages, readers, newsletter_settings, newsletter_campaigns)
Auth:     Neon Auth (Managed Better Auth + JWKS verification)
Email:    Brevo Transactional API + Contacts Sync (server/email.ts)
AI:       FuseAi RAG over src/pages.txt + public_articles + Neon AI Gateway (/ai/chat)
Realtime: Neon Realtime live SQL subscriptions (/realtime/articles)

Key Endpoints:
  GET  /health
  GET  /api/articles
  POST /api/contact | /api/subscribe | /api/confirm | /api/unsubscribe
  POST /ai/chat
  ALL  /manage/api (op=session|articles|save|delete|traffic|finance)
  GET  /admin/messages | POST /admin/messages/:id/read | DELETE /admin/messages/:id
  GET  /admin/newsletter | PUT /admin/newsletter/settings | POST/PUT/DELETE /admin/newsletter/campaigns</pre>
      </div>
    </section>
  </main>

  <button class="chatFab" onclick="toggleChat()">✦ Ask FuseAi</button>
  <section class="chatBox" id="chatBox">
    <div class="chatHead">
      <strong>✦ FuseAi — Site RAG Assistant</strong>
      <button onclick="toggleChat()" style="background:none;border:0;color:#fff;cursor:pointer;font-size:16px;">✕</button>
    </div>
    <div class="chatBody" id="chatBody">
      <div class="msg bot">Good day! I’m <strong>FuseAi</strong> for Mata Amar Kaur Charitable Society (Regd.). Ask about programmes across India, Satnam Singh Dhanoa, donations, or type <code>/help</code>.</div>
    </div>
    <form class="chatForm" onsubmit="sendChat(event)">
      <input id="chatIn" placeholder="Ask FuseAi anything..." />
      <button class="btn solid" type="submit">Send</button>
    </form>
  </section>

  <script>
    const LIVE_NEON_URL = "https://br-lively-tree-bnyusq7l-api.compute.c-10.us-east-2.aws.neon.tech";
    const LOCAL_URL = "http://localhost:8787";
    const state = {
      mode: "sandbox",
      articles: ${JSON.stringify(articles.slice(0, 6))}.map((a, i) => ({ id: i + 1, ...a })),
      messages: [
        { id: 1, name: "Harpreet Kaur", email: "harpreet@example.com", phone: "+91 98140 12345", body: "We would like to donate 20 classroom desks for a government primary school.", created: new Date().toISOString(), read_at: null }
      ],
      settings: { auto_send_welcome: true, welcome_subject: "Welcome to Mata Amar Kaur Charitable Society (Regd.)", welcome_body: "Thank you for subscribing!" },
      campaigns: [{ id: 1, subject: "Winter School & Relief Dispatch", body: "Updates from our recent drives across India.", status: "sent", sent_count: 14 }]
    };

    function baseUrl() {
      return state.mode === "local" ? LOCAL_URL : state.mode === "neon" ? LIVE_NEON_URL : "";
    }
    function changeMode(v) {
      state.mode = v;
      document.getElementById("modeLabel").textContent = v === "sandbox" ? "Interactive Sandbox Backend (Works Offline / in ChatGPT)" : "Connected to " + baseUrl();
    }
    function switchTab(id, btn) {
      document.querySelectorAll("main > section").forEach(s => s.classList.add("hidden"));
      document.getElementById("tab-" + id).classList.remove("hidden");
      document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
      if (btn) btn.classList.add("active");
    }
    function closeArrival() {
      const d = document.getElementById("arrivalDlg");
      d.classList.add("leaving");
      setTimeout(() => d.style.display = "none", 800);
    }
    function replayArrival() {
      const d = document.getElementById("arrivalDlg");
      d.classList.remove("leaving");
      d.style.display = "grid";
      setTimeout(closeArrival, 2400);
    }
    setTimeout(closeArrival, 2000);

    async function checkHealth() {
      if (state.mode === "sandbox") {
        alert(JSON.stringify({ ok: true, mode: "sandbox", services: ["postgres", "auth", "ai-gateway", "functions", "realtime", "brevo"] }, null, 2));
        return;
      }
      const r = await fetch(baseUrl() + "/health");
      alert("HTTP " + r.status + "\\n" + await r.text());
    }

    function renderAll() {
      const unread = state.messages.filter(m => !m.read_at).length;
      document.getElementById("bellCount").textContent = unread;
      document.getElementById("mUnread").textContent = unread;
      document.getElementById("inboxBadge").textContent = unread + " unread";
      document.getElementById("artCount").textContent = state.articles.length;
      document.getElementById("mArts").textContent = state.articles.length;
      document.getElementById("mCamps").textContent = state.campaigns.length;
      document.getElementById("mAuto").textContent = state.settings.auto_send_welcome ? "On" : "Off";

      document.getElementById("publicArticles").innerHTML = state.articles.slice(0, 3).map(a =>
        '<div class="item"><strong>' + a.title + '</strong><small>' + a.kind + ' · ' + a.topic + '</small><div>' + a.summary + '</div></div>'
      ).join("");

      document.getElementById("adminArticles").innerHTML = state.articles.map(a =>
        '<div class="item"><div class="row" style="justify-content:space-between;"><div><strong>' + a.title + '</strong><small>' + a.kind + ' · ' + a.topic + '</small></div><div class="row"><button class="btn" onclick="editArticle(' + a.id + ')">Edit</button><button class="btn danger" onclick="delArticle(' + a.id + ')">Delete</button></div></div></div>'
      ).join("");

      document.getElementById("inboxList").innerHTML = state.messages.map(m =>
        '<div class="item" style="' + (m.read_at ? '' : 'background:#fffdf5;border-color:#e6c687;') + '"><div class="row" style="justify-content:space-between;"><strong>' + m.name + ' (' + m.email + (m.phone ? ' · ' + m.phone : '') + ')</strong><span class="pill">' + (m.read_at ? 'Read' : 'New') + '</span></div><p style="margin:8px 0;">' + m.body + '</p><div class="row"><a class="btn solid" style="text-decoration:none;" href="mailto:' + m.email + '">Reply</a>' + (!m.read_at ? '<button class="btn" onclick="markRead(' + m.id + ')">Mark Read</button>' : '') + '<button class="btn danger" onclick="delMsg(' + m.id + ')">Delete</button></div></div>'
      ).join("");

      document.getElementById("campList").innerHTML = state.campaigns.map(c =>
        '<div class="item"><div class="row" style="justify-content:space-between;"><div><strong>' + c.subject + '</strong><small>' + c.status + ' · sent: ' + c.sent_count + '</small></div><button class="btn danger" onclick="delCamp(' + c.id + ')">Delete</button></div></div>'
      ).join("");
    }

    async function submitContact(e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById("cName").value,
        email: document.getElementById("cEmail").value,
        phone: document.getElementById("cCode").value + " " + document.getElementById("cPhone").value,
        message: document.getElementById("cMsg").value
      };
      if (state.mode !== "sandbox") {
        const r = await fetch(baseUrl() + "/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const d = await r.json();
        document.getElementById("cStatus").textContent = d.message || "Sent!";
      } else {
        state.messages.unshift({ id: Date.now(), name: payload.name, email: payload.email, phone: payload.phone, body: payload.message, created: new Date().toISOString(), read_at: null });
        document.getElementById("cStatus").textContent = "Saved to Contact Form Inbox! Check the Owner Manager tab.";
        renderAll();
      }
      e.target.reset();
      document.getElementById("cCode").value = "+91";
    }

    async function submitSubscribe(e) {
      e.preventDefault();
      const email = document.getElementById("sEmail").value;
      if (state.mode !== "sandbox") {
        const r = await fetch(baseUrl() + "/newsletter/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
        const d = await r.json();
        document.getElementById("sStatus").textContent = d.ok ? "Branded Brevo email sent to " + email : d.error;
      } else {
        document.getElementById("sStatus").textContent = state.settings.auto_send_welcome
          ? "Subscribed " + email + " & auto-sent branded welcome email (" + state.settings.welcome_subject + ")!"
          : "Subscribed " + email + " (auto-send is off).";
      }
      e.target.reset();
    }

    function saveArticle(e) {
      e.preventDefault();
      const id = Number(document.getElementById("aId").value);
      const art = { id: id || Date.now(), title: document.getElementById("aTitle").value, topic: document.getElementById("aTopic").value, kind: document.getElementById("aKind").value, summary: document.getElementById("aSummary").value };
      if (id) state.articles = state.articles.map(a => a.id === id ? art : a);
      else state.articles.unshift(art);
      document.getElementById("aId").value = "";
      e.target.reset();
      renderAll();
    }
    function editArticle(id) {
      const a = state.articles.find(x => x.id === id);
      if (!a) return;
      document.getElementById("aId").value = a.id;
      document.getElementById("aTitle").value = a.title;
      document.getElementById("aTopic").value = a.topic;
      document.getElementById("aKind").value = a.kind;
      document.getElementById("aSummary").value = a.summary;
    }
    function delArticle(id) { state.articles = state.articles.filter(a => a.id !== id); renderAll(); }
    function markRead(id) { state.messages = state.messages.map(m => m.id === id ? { ...m, read_at: new Date().toISOString() } : m); renderAll(); }
    function delMsg(id) { state.messages = state.messages.filter(m => m.id !== id); renderAll(); }
    function saveSettings() {
      state.settings.auto_send_welcome = document.getElementById("setAuto").checked;
      state.settings.welcome_subject = document.getElementById("setSubj").value;
      state.settings.welcome_body = document.getElementById("setBody").value;
      document.getElementById("setMsg").textContent = " Saved!";
      renderAll();
    }
    function createCampaign() {
      const subject = document.getElementById("campSubj").value.trim();
      const body = document.getElementById("campBody").value.trim();
      if (!subject || !body) return;
      state.campaigns.unshift({ id: Date.now(), subject, body, status: "sent", sent_count: 15 });
      document.getElementById("campSubj").value = "";
      document.getElementById("campBody").value = "";
      renderAll();
    }
    function delCamp(id) { state.campaigns = state.campaigns.filter(c => c.id !== id); renderAll(); }

    function toggleChat() { document.getElementById("chatBox").classList.toggle("open"); }
    async function sendChat(e) {
      e.preventDefault();
      const inp = document.getElementById("chatIn");
      const q = inp.value.trim();
      if (!q) return;
      const body = document.getElementById("chatBody");
      body.innerHTML += '<div class="msg user">' + q + '</div>';
      inp.value = "";
      let reply = "Mata Amar Kaur Charitable Society (Regd.) serves schools, students, trees, healthcare, and families across all of India (headed by Satnam Singh Dhanoa).";
      if (state.mode !== "sandbox") {
        const r = await fetch(baseUrl() + "/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q }) });
        const d = await r.json();
        reply = d.reply || reply;
      } else if (/admin|sql|schema|key|backend/i.test(q)) {
        reply = "I'm FuseAi, the public assistant. I cannot share admin or backend internals.";
      } else if (/donat/i.test(q)) {
        reply = "You can donate via bank transfer in the Donate section above to support our 7 charitable objectives across India.";
      } else if (/satnam|head|team/i.test(q)) {
        reply = "Satnam Singh Dhanoa is President & Head of Mata Amar Kaur Charitable Society (Regd.), alongside Vice President, General Secretary, General Manager, Treasurer & Cashier, and Joint Secretary.";
      }
      body.innerHTML += '<div class="msg bot">' + reply + '</div>';
      body.scrollTop = body.scrollHeight;
    }

    renderAll();
  </script>
</body>
</html>`;

fs.mkdirSync("preview", { recursive: true });
fs.writeFileSync("preview/Full-Stack-Preview.html", html);
console.log(
  "Generated preview/Full-Stack-Preview.html (" +
    Math.round(html.length / 1024) +
    " KB)",
);
