# 🔬 PaperLens AI

**See research papers clearly.** PaperLens AI is a web application that transforms any academic paper into a beautiful, structured visual explanation — including summaries, key concepts, math breakdowns, interactive mind maps, and learning cards — powered by Claude AI.

---

## What PaperLens AI Does

PaperLens AI lets users paste paper text, upload a PDF, or enter an arXiv URL, then click one button. The app processes the paper using Claude's language model and returns a richly structured visual explanation page. The explanation includes a summary card with difficulty level, key concepts as interactive chips, beginner-friendly math breakdowns with symbol tables, a clickable SVG mind map, five learning cards that answer the most useful questions about the paper, and related topics linking to further reading. The goal is to make research papers approachable for students, junior engineers, and researchers who need to understand a paper quickly without fighting dense academic prose.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Next.js SSR)                │
│  Home Page → Analyzing Page → Result Page               │
│  (React, Tailwind CSS, custom SVG mind map)             │
└──────────────────┬──────────────────────────────────────┘
                   │ HTTP
┌──────────────────▼──────────────────────────────────────┐
│              Next.js API Routes (Node.js)                │
│                                                          │
│  POST /api/submit   → validates input, creates DB row   │
│  POST /api/process  → async worker: extract + AI call   │
│  GET  /api/status   → poll for analysis state           │
│  POST /api/retry    → reset failed job and re-run       │
│  GET  /api/recent   → fetch last 10 analyses            │
└──────────┬──────────────────────────┬───────────────────┘
           │                          │
    ┌──────▼──────┐          ┌────────▼────────┐
    │  PostgreSQL  │          │  Anthropic API   │
    │  (analyses  │          │  (Claude Sonnet) │
    │   table)    │          │                  │
    └─────────────┘          └─────────────────-┘
```

**Layers:**
- **Frontend**: Next.js Pages Router (SSR + CSR). Each result page is fully rendered on the server first (via API call), then hydrated for interactivity.
- **API Routes**: Next.js API routes act as the Node.js backend. `/api/process` is the async worker — it's called via a fire-and-forget HTTP request from `/api/submit` and returns 202 immediately, then runs AI analysis asynchronously.
- **Database**: PostgreSQL stores each analysis as a row with a UUID, status, raw content, and JSONB result column.
- **AI**: Anthropic Claude Sonnet is called with a structured prompt that returns pure JSON with all UI sections pre-filled.

---

## Why This Stack?

**Next.js (Pages Router)**: Pages Router was chosen over App Router because it has more mature API route support with simpler request/response handling. The pages/api directory makes it trivial to colocate backend logic with the frontend. SSR gives good SEO and fast first paint.

**PostgreSQL**: Papers and their analyses are structured data with a clear lifecycle (pending → processing → completed). PostgreSQL's JSONB column is perfect for storing the variable-shape AI output without needing a rigid schema for every possible section. It's also battle-tested and production-ready.

**Node.js API Routes (no separate server)**: For this scope, Next.js API routes are sufficient and avoid the operational overhead of running a separate Express process. The trade-off is that long-running AI calls block the route handler, which is mitigated by the fire-and-forget pattern in `/api/process`.

**Claude (Anthropic) as the AI provider**: The structured JSON output requirement makes Claude the best fit — it follows complex JSON schemas reliably. The same model used to generate this code is used in production.

**Async pattern**: Rather than a Redis queue (which would require an additional service), the async processing is implemented as a self-call: `/api/submit` fires an HTTP request to `/api/process` without awaiting it, immediately returning the analysis ID to the client. The client polls `/api/status` every 2.5 seconds. This is simple, requires no extra infrastructure, and is easy to explain.

---

## Folder Structure

```
paperlens-ai/
├── components/
│   ├── MathSection.js     # Math breakdown with equation display
│   └── MindMap.js         # SVG-based interactive mind map
├── lib/
│   ├── db.js              # PostgreSQL pool + query helper
│   └── ai.js              # Claude API call + arXiv fetch utility
├── pages/
│   ├── _app.js            # Root app wrapper
│   ├── index.js           # Home / paper input page
│   ├── analyzing/
│   │   └── [id].js        # Processing status page (polls every 2.5s)
│   ├── result/
│   │   └── [id].js        # Visual explanation result page
│   └── api/
│       ├── submit.js      # POST - submit paper for analysis
│       ├── process.js     # POST - async AI worker (internal)
│       ├── status.js      # GET  - check analysis status
│       ├── retry.js       # POST - retry failed analysis
│       └── recent.js      # GET  - fetch recent analyses
├── styles/
│   └── globals.css        # Tailwind + custom CSS + Google Fonts
├── migration.sql          # Database schema
├── .env.example           # Environment variable template
├── next.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- An Anthropic API key ([get one here](https://console.anthropic.com))

### 1. Clone and Install

```bash
git clone https://github.com/your-username/paperlens-ai.git
cd paperlens-ai
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in:
- `DATABASE_URL` — your PostgreSQL connection string
- `ANTHROPIC_API_KEY` — your Anthropic API key
- `NEXT_PUBLIC_BASE_URL` — `http://localhost:3000` for local dev

### 3. Set Up the Database

```bash
# Create the database
createdb paperlens

# Run the migration
psql -d paperlens -f migration.sql
```

Or using a connection string:
```bash
psql postgresql://postgres:password@localhost:5432/paperlens -f migration.sql
```

### 4. Run the App

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## .env.example Walkthrough

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:pass@localhost:5432/paperlens` |
| `ANTHROPIC_API_KEY` | Anthropic API key from console.anthropic.com | `sk-ant-api03-...` |
| `NEXT_PUBLIC_BASE_URL` | App base URL (used for internal async HTTP call) | `http://localhost:3000` |
| `INTERNAL_SECRET` | Shared secret between submit and process routes | any long random string |
| `NODE_ENV` | `development` or `production` | `development` |

---

## API Endpoints

### `POST /api/submit`
Submit a paper for analysis.

**Request body:**
```json
{
  "inputType": "text",        // "text" | "pdf" | "url"
  "content": "Abstract...",  // for inputType=text
  "url": "https://...",      // for inputType=url
  "pdfBase64": "JVBERi...",  // for inputType=pdf
  "title": "Optional title"  // optional
}
```

**Response:**
```json
{
  "analysisId": "uuid-here",
  "status": "pending"
}
```

---

### `GET /api/status?id=<uuid>`
Check analysis status.

**Response:**
```json
{
  "id": "uuid",
  "status": "completed",   // pending | processing | completed | failed
  "title": "Paper Title",
  "result": { /* full AI output */ },
  "error": null,
  "createdAt": "2026-05-14T...",
  "updatedAt": "2026-05-14T..."
}
```

---

### `POST /api/retry`
Retry a failed analysis.

**Request body:** `{ "id": "uuid" }`

**Response:** `{ "message": "Retry started", "status": "pending" }`

---

### `GET /api/recent`
List last 10 analyses.

**Response:**
```json
{
  "analyses": [
    { "id": "uuid", "status": "completed", "paper_title": "...", "input_type": "text", "created_at": "..." }
  ]
}
```

---

### `POST /api/process` (Internal)
Async worker. Called internally by `/api/submit`. Requires `x-internal-key` header matching `INTERNAL_SECRET`. Returns 202 immediately, processes in background.

---

## The AI Prompt

The full system prompt is in `lib/ai.js`. The key design decisions:

1. **Pure JSON output**: The system prompt instructs Claude to return ONLY valid JSON with no markdown, no preamble. This makes parsing deterministic.
2. **Fixed schema**: Every UI section is explicitly defined in the JSON structure, so the frontend can render without any conditional logic for missing fields.
3. **Math fallback**: If no equations are found, `hasEquations: false` is set and the UI renders a friendly empty state instead of a blank section.
4. **Beginner-friendly**: The prompt explicitly asks for plain-language explanations and analogies, targeting students and junior engineers.
5. **Content limit**: Paper content is sliced to 12,000 characters before sending to stay within reasonable token limits.

---

## How Async Processing Works

```
Browser          /api/submit         /api/process         PostgreSQL
   │                  │                    │                    │
   │── POST submit ──►│                    │                    │
   │                  │── INSERT row ─────►│                    │
   │                  │   status=pending   ▼                    │
   │                  │── fire-and-forget HTTP POST ──────────►│
   │◄── 201 {id} ─────│   (no await)       │                    │
   │                  │                    │── UPDATE pending──►│
   │── poll /status ─►│                    │   → processing     │
   │                  │                    │                    │
   │                  │              [AI call ~10-30s]          │
   │                  │                    │                    │
   │                  │                    │── UPDATE result ──►│
   │                  │                    │   status=completed │
   │── poll /status ─►│                    │                    │
   │◄── {status:     ─│                    │                    │
   │    completed}    │                    │                    │
   │                  │                    │                    │
   │── navigate to result page             │                    │
```

The browser polls `/api/status` every 2.5 seconds. When `status === 'completed'`, it navigates to the result page. The analyzing page also animates through fake "processing steps" to make the wait feel purposeful.

---

## How the Frontend Detects Completion

In `pages/analyzing/[id].js`, a `setInterval` calls `fetch('/api/status?id=...')` every 2,500ms. When the response contains `status === 'completed'`, the interval is cleared and `router.push('/result/${id}')` navigates to the result. On failure, the interval is cleared and a retry button is shown. The result page also handles the case where a user navigates directly to `/result/:id` before analysis completes by redirecting back to the analyzing page.

---

## Known Bugs / Limitations

1. **No real job queue**: The fire-and-forget HTTP call approach means if the Node.js process restarts mid-analysis, the job is lost (stays in `processing` state forever). A Redis queue (BullMQ) would fix this.
2. **PDF text extraction quality**: `pdf-parse` works well for text-based PDFs but fails on scanned image PDFs. A Python microservice with `pdfplumber` or `PyMuPDF` would be more robust.
3. **arXiv-only URL support**: URL fetching is optimized for arXiv. Other sources (bioRxiv, Semantic Scholar) may not extract correctly.
4. **No authentication**: Any user can view any analysis result by UUID (UUIDs are unguessable but not private).
5. **Content truncation**: Papers are truncated at 12,000 characters. Very long papers may lose important sections.
6. **Rate limiting**: No rate limiting on the submit endpoint. In production, add IP-based rate limiting.

---

## What I Would Improve With More Time

1. **Python microservice** for PDF processing (`pdfplumber` + `PyMuPDF` for images, figure extraction)
2. **Redis + BullMQ** for a proper job queue with retry, backoff, and dead letter queues
3. **React Flow mind map** for a polished, draggable, zoomable mind map with curved edges
4. **PDF thumbnail** using a canvas renderer or PDF.js for actual page previews
5. **Chat with paper** feature — post-analysis, allow follow-up questions about the paper
6. **Export to PDF** — generate a shareable visual summary PDF
7. **User accounts** — save papers to a personal library, search history
8. **Streaming AI response** — stream the AI output section by section for faster perceived performance
9. **Dark/light mode toggle**
10. **Docker Compose** with PostgreSQL + app + Redis pre-configured

---

## Deployment

### Vercel (Recommended)
```bash
vercel --prod
```
Set all environment variables in the Vercel dashboard. Use a managed PostgreSQL like Neon or Supabase.

### Manual
```bash
npm run build
npm start
```

---

## Screenshots

The app has three screens:
- **Home**: Dark, glassmorphic card with tab-switcher (Text / PDF / URL), title field, content area, and a glowing "Analyze Paper →" button
- **Analyzing**: Animated processing page with orbital spinner and step-by-step progress indicator
- **Result**: Full visual explanation with summary card, concept chips, math section, SVG mind map, learning cards, and related topics links

---

*Built for the PaperLens AI Engineering Assignment · May 2026*
