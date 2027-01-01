# Mata Amar Kaur Charitable Society (Regd.)

Official web platform and administrative operations portal for **Mata Amar Kaur Charitable Society (Regd.)** — a registered charitable organisation supporting government schools, underprivileged students, tree plantation, healthcare, disaster aid, and family welfare across India.

---

## Key Features

### Public Platform
- **Organisation & Programmes**: Dedicated pages for Mission & Vision, Objectives, School Support, Student Assistance, Tree Plantation, Relief & Family Aid, Leadership & Office Bearers, and News/Blog updates.
- **Bank-Transfer Donations**: Transparent bank account details (`GET /api/bank`) and a donor transfer-reference submission workflow (`POST /api/transfer`) without third-party payment gateway intermediaries.
- **Contact & Newsletter**: Contact form with international phone-code support (`+91` default) and embedded map, plus newsletter subscription with double opt-in confirmation and unsubscribe links powered by **Brevo**.
- **FuseAI Assistant**: Grounded RAG knowledge engine (`POST /api/ai/chat`) with hybrid retrieval, source citations, and page navigation over public site content and published articles — strictly isolated from private donor and admin records.

### Staff & Operations Portal (`/manage/`)
- **Protected Access**: Authenticated staff dashboard backed by **Neon Auth** and server-side role verification.
- **Donation Verification**: Review donor-submitted bank transfer references, inspect details, and record verification or rejection statuses.
- **Content & Newsletter Manager**: Full CRUD for news/blog articles, custom branded newsletter campaign builder, and automatic welcome-email settings.
- **Contact Inbox**: Real-time unread notification badge and full message viewer for donor and visitor inquiries.
- **AI Knowledge Control Centre**: Monitor indexed sources, sync runs, retrieval health, and trigger incremental re-indexing.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, Lucide Icons
- **Backend API**: Hono (Node.js / Render via `neon-api/server.ts`, plus Cloudflare Pages Functions in `functions/`)
- **Database & Auth**: Neon PostgreSQL (`@neondatabase/serverless`, `pg`), Neon Auth (`@neon/auth`), Neon Realtime (`@neon/realtime`)
- **Email**: Brevo (`server/email.ts`)
- **Deployment**: Configured for **Vercel** (`vercel.json`) + **Render** (`render.yaml`) as well as Cloudflare Pages (`wrangler.jsonc`)

---

## Getting Started

### Prerequisites
- Node.js `22+` (or `24`)
- A Neon PostgreSQL database and `.env.local` configured from `.env.example`

### Installation & Local Development

```bash
npm ci
cp .env.example .env.local
```

Fill in the required environment variables in `.env.local` (Neon `DATABASE_URL`, Neon Auth credentials, `BREVO_API_KEY`, etc.), then run:

```bash
# Start the Vite frontend dev server
npm run dev

# Start the Hono API server (in a separate terminal)
npm run start:render
```

### Build & Verification

```bash
# Typecheck, lint, unit/access tests, production build, security scan, and edge bundle check
npm run verify

# Evaluate the FuseAI knowledge engine
npm run test:ai
```

---

## Project Structure

```text
├── src/            # Public frontend & admin portal React components
├── manage/         # Admin dashboard entry (/manage/)
├── server/         # Shared backend modules (DB, auth, email, knowledge engine, SEO)
├── neon-api/       # Hono API server for Render / Node.js deployment
├── functions/      # Cloudflare Pages Functions handlers
├── postgres/       # SQL schemas, migrations, and seed files
├── public/         # Static assets, fonts, images, and routing config
├── scripts/        # Verification, AI evaluation, seeding, and preview scripts
├── vercel.json     # Vercel frontend & API proxy configuration
└── render.yaml     # Render backend web service configuration
```

---

Designed & Developed by Anshpreet Singh
