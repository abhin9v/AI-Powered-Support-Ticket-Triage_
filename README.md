# AI-Powered Support Ticket Triage

Rule-based support ticket triage (no external AI APIs). A minimal Express + SQLite (Prisma) API classifies tickets locally, persists them, and serves history newest-first.

## Quick start (backend)

```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

- Health: `GET http://localhost:4000/health`
- Analyze + save: `POST http://localhost:4000/tickets/analyze` with JSON `{ "text": "..." }`
- List tickets: `GET http://localhost:4000/tickets`

## Quick start (frontend)

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:3000` (expects backend on port `4000`).

## Docker

```bash
docker compose up --build
```

Starts:
- Backend API on `http://localhost:4000`
- Frontend UI on `http://localhost:3000`

## Tests

Analyzer-only unit tests (Jest):

```bash
cd backend
npm test
```

## Architecture (backend)

| Layer | Role |
|--------|------|
| `routes/ticketRoutes.js` | HTTP paths under `/tickets` |
| `controllers/ticketController.js` | Validation, status codes, JSON errors |
| `services/ticketService.js` | Prisma persistence + calls `analyzeTicket` |
| `analyzer/` | Pure keyword rules + scoring (`rules.js` + `analyzer.js`) |
| `db/` | Prisma schema, migrations, SQLite file |

Flow: **HTTP → controller → service → analyzer → Prisma create → JSON**.

## Keyword rules (config)

All classification keywords live in `backend/analyzer/rules.js` (`categories`, `urgencyPhrases`, `stopwords`, `refundOverrides`). Adjust there only—no code changes needed for tuning lists.

## Custom rule (assignment)

If the normalized ticket text contains **`refund`**:

- **Category** is forced to **Billing**
- **Priority** is forced to **P1** (high)
- **Confidence** is floored at **0.9**

This matches the common ops need to fast-path payment disputes over generic keyword noise.

## Design decisions & trade-offs

- **Keyword substring matching** is simple and fast; it can misclassify short ambiguous phrases.
- **SQLite + Prisma** keeps install and deploy small; not ideal for very high concurrent write loads.
- **JSON columns stored as strings** in SQLite avoids Prisma JSON migration quirks and keeps the schema tiny.
- **Prisma 6** is used for a standard `PrismaClient` without driver adapters (Prisma 7 adds adapter complexity).

## Limitations

- No auth, rate limiting, or multi-tenant isolation.
- English-oriented keyword lists; no stemming or multilingual support.
- Confidence is heuristic, not probabilistic.

## API examples

**POST /tickets/analyze**

```json
{ "text": "Billing issue: charged twice, need refund ASAP" }
```

**GET /tickets**

Returns `{ "tickets": [ { "id", "text", "category", "priority", "urgencySignals", "keywords", "confidence", "createdAt" }, ... ] }` sorted by `createdAt` descending.
