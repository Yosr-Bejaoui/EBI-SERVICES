<div align="center">

<img src="src/assets/images/readme_hero_banner_1798645853282.jpg" alt="EBI Services — Enterprise SaaS Platform & Corporate CRM" width="100%" />

# EBI Services — Enterprise SaaS Platform & Corporate CRM

**Full-stack B2B SaaS platform combining a role-based Client Portal, Admin CRM & Analytics Suite, Quote Lifecycle Engine, Appointment Scheduler, and an AI-powered Lead Qualification Pipeline.**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=flat-square&logo=vite&logoColor=fff)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=fff)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?style=flat-square&logo=googlegemini&logoColor=fff)](https://ai.google.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-3.9-22B5BF?style=flat-square)](https://recharts.org/)

[Architecture](#system-architecture) · [AI Lead Pipeline](#ai-lead-qualification-pipeline) · [API Reference](#rest-api-reference) · [Data Model](#domain-data-model) · [Local Setup](#local-development) · [Production Roadmap](#security--production-roadmap)

</div>

---

## Engineering Overview

**EBI Services** is engineered as a modular, type-safe enterprise platform supporting three corporate service verticals: **Custom Software Development**, **IT Recruitment & HR Sourcing**, and **Tele-Services / Back-Office Outsourcing**.

This repository demonstrates end-to-end full-stack engineering patterns:

- **Single-Port Full-Stack Architecture** — Express serves both the REST API (`/api/*`) and either Vite SSR middleware (development) or bundled static assets (production) from a single Node.js process on port `3000`.
- **Shared End-to-End Type Contracts** — Frontend components (`src/`), client state layer (`src/clientDb.ts`), Express handlers (`server.ts`), and persistence (`server/db.ts`) all share strict TypeScript domain interfaces from `src/types.ts`.
- **Structured AI Output & Graceful Degradation** — Server-side `@google/genai` integration uses `gemini-2.5-flash` with `responseMimeType: "application/json"` for deterministic lead scoring, department routing, and conversational intent extraction, paired with deterministic heuristic fallbacks when no API key is present.
- **Role-Based Access Control (RBAC)** — Separate `admin` and `client` authorization scopes enforced across UI routing and Express middleware (`requireAuth`, `requireAdmin`) using sandbox-safe `Authorization: Bearer` tokens.
- **Real-Time Analytics & Auditability** — Recharts-powered revenue trends, department distribution charts, quote conversion KPIs, CSV exports, notification feeds, and capped activity audit logs (`200` rolling entries on the server store).

---

## System Architecture

<p align="center">
  <img src="src/assets/images/system_architecture_1798645855366.jpg" alt="Four-layer system architecture: React Client, Express API & RBAC Middleware, Gemini AI Engine, and Persistence Layer" width="100%" />
</p>

### Component Topology

```mermaid
flowchart LR
  subgraph Client["Frontend SPA (React 19 + TS + Tailwind v4)"]
    UI["Public Pages & Views\n(Home, Services, About, Contact)"]
    Portal["Client Portal\n(Quotes, Appointments, Chat, Vault)"]
    Admin["Admin CRM\n(Leads, Analytics, Config, Audit Logs)"]
    Bot["AI Consulting Widget"]
    CStore["clientDb.ts\n(localStorage Adapter)"]
  end

  subgraph Server["Unified Node.js Server (server.ts)"]
    Vite["Vite Dev Middleware /\nStatic dist/ Server"]
    Auth["RBAC Middleware\n(requireAuth / requireAdmin)"]
    API["REST API\n(25+ Endpoints)"]
    AI["Gemini 2.5 Flash\nLazy Loader + Fallback"]
    DB["Database Class\n(server/db.ts)"]
  end

  JSON[("server-db.json\nFile-Backed Store")]
  Gemini[("Google Gemini API\ngemini-2.5-flash")]

  UI & Portal & Admin & Bot --> CStore
  Portal -. "/api/files/download/*" .-> API
  API --> Auth --> DB --> JSON
  API --> AI --> Gemini
  Vite --> Client
```

### Architectural Note: Dual-Mode Persistence

> Transparency matters in engineering documentation. This codebase contains **two complete, schema-aligned data layers**:

| Layer | Location | Storage Engine | Purpose |
| :--- | :--- | :--- | :--- |
| **Client Sandbox Store** | `src/clientDb.ts` | Browser `localStorage` (`ebi_db_*`) | Powers the interactive React UI (`App`, `PortalView`, `AdminView`, `AIChatbot`, `ContactView`) with instant state persistence in sandboxed iframe previews where backend databases are ephemeral. |
| **Server API & JSON Store** | `server.ts` + `server/db.ts` | `server-db.json` (Node `fs`) | Complete Express REST API with RBAC middleware, server-side Gemini 2.5 Flash lead classification, conversational intent parsing, report aggregation, and simulated document downloads. |

The frontend currently writes to `clientDb.ts` for zero-latency demo isolation and calls `/api/files/download/:filename` for quote downloads. Switching the UI to server-authoritative persistence only requires replacing `clientDb` calls with `fetch('/api/...')` calls carrying the `Authorization: Bearer <token>` header.

---

## Interface & CRM Capabilities

<p align="center">
  <img src="src/assets/images/admin_crm_preview_1798645855694.jpg" alt="Concept preview of the Admin CRM Analytics Dashboard" width="100%" />
</p>
<p align="center"><em>Concept visual representing the Admin CRM suite (KPI cards, revenue area chart, department breakdown donut chart, and lead pipeline table).</em></p>

| Module | Component | Technical Capabilities |
| :--- | :--- | :--- |
| **Client Portal** | `src/components/PortalView.tsx` | Multi-tab workspace for quote request submission (with base64 file attachments), formal quote accept/reject state transitions, timezone-aware appointment booking, client–admin messaging threads, and a document vault. |
| **Admin CRM & Analytics** | `src/components/AdminView.tsx` | KPI telemetry (accepted revenue, pending quote value, conversion rate, client count), Recharts `AreaChart` & `PieChart` visualizations, multi-filter lead search (department & status), CSV export generator, dynamic quote issuing, appointment triage, system prompt settings, and activity audit log viewer. |
| **Auth & Notifications** | `src/App.tsx` | Client/Admin login & provisioning flows, `localStorage` session restoration, password visibility toggling, simulated recovery flow, and polling notification drawer (`10s` interval) scoped by role. |
| **Floating AI Consultant** | `src/components/AIChatbot.tsx` | Persistent floating assistant with contextual quick-actions, simulated typing indicators, user auto-prefill when authenticated, and an embedded Lead Scoper form that routes prospects directly into the CRM pipeline with admin notifications. |
| **Corporate Showcase** | `HomeView`, `ServicesView`, `AboutView`, `ContactView` | Responsive service catalog tabs, SLA & delivery metrics, corporate overview, and direct lead-intake form integrated with CRM logging. |

---

## AI Lead Qualification Pipeline

<p align="center">
  <img src="src/assets/images/ai_lead_pipeline_1798645855225.jpg" alt="AI lead qualification pipeline routing incoming conversations through Gemini 2.5 Flash into three enterprise departments" width="100%" />
</p>

The server-side AI pipeline (`server.ts`) implements **lazy SDK initialization**, **structured JSON extraction**, and **deterministic fallback routing**:

1. **Lazy Client Instantiation** (`getAI()`): Initializes `GoogleGenAI` only when `process.env.GEMINI_API_KEY` is configured and non-placeholder, preventing startup crashes in offline/CI environments.
2. **Automated Lead Scoring** (`POST /api/leads`):
   - Persists incoming leads immediately to avoid data loss.
   - Dispatches a structured prompt to `gemini-2.5-flash` with `responseMimeType: "application/json"`.
   - Enriches the lead record with `suggestedDepartment` (`Development` | `Recruitment` | `Outsourcing`), `priority` (`low` | `medium` | `high`), `conversationSummary`, and actionable CRM `notes`.
   - Falls back to keyword/budget heuristics if the API key is missing or the upstream call fails.
3. **Dual-Pass Conversational Intent Extraction** (`POST /api/chat`):
   - **Pass 1**: Generates a domain-grounded response using configurable `systemSettings.chatbotPrompt` + the corporate knowledge base + mapped conversation history.
   - **Pass 2**: Extracts 8 structured lead fields (`name`, `company`, `email`, `phone`, `country`, `projectDescription`, `budget`, `deadline`) and returns `hasCompletedLead: boolean` alongside the assistant reply.

---

## REST API Reference

All protected endpoints expect `Authorization: Bearer <token>`. Admin routes enforce `user.role === 'admin'` via `requireAdmin` middleware.

| Domain | Method | Endpoint | Auth | Description |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticates user credentials and issues Bearer token |
| | `POST` | `/api/auth/register` | Public | Provisions a new `client` account + welcome notification |
| | `GET` | `/api/auth/me` | Bearer | Resolves active user from token |
| **CRM Leads** | `GET` | `/api/leads` | Admin | Lists all leads |
| | `POST` | `/api/leads` | Public | Creates lead + runs Gemini 2.5 Flash scoring & routing |
| | `PUT` | `/api/leads/:id` | Admin | Updates lead status, notes, or classification |
| | `DELETE` | `/api/leads/:id` | Admin | Deletes a lead record |
| **Appointments** | `GET` | `/api/appointments` | Auth | Returns all (admin) or own (client) bookings |
| | `POST` | `/api/appointments` | Auth | Schedules consultation and notifies admins |
| | `PUT` | `/api/appointments/:id` | Auth | Admin updates status/notes; client may only `cancelled` |
| **Quote Requests** | `GET` | `/api/quote-requests` | Auth | Scoped quote request listing |
| | `POST` | `/api/quote-requests` | Auth | Creates request + registers optional base64 document |
| | `PUT` | `/api/quote-requests/:id` | Auth | Updates status (`accepted`/`rejected` scoped for clients) |
| **Quotes** | `GET` | `/api/quotes` | Auth | Lists formal quotes scoped by ownership |
| | `POST` | `/api/quotes` | Admin | Issues formal quote & auto-transitions request to `quoted` |
| | `PUT` | `/api/quotes/:id` | Auth | Accepts/rejects quote and syncs parent request status |
| **Messaging** | `GET` | `/api/conversations` | Auth | Lists all threads (admin) or get-or-create client thread |
| | `GET` | `/api/messages/:conversationId` | Auth | Retrieves thread history with ownership check |
| | `POST` | `/api/messages` | Auth | Sends message + dispatches cross-role notification |
| **Documents** | `GET` | `/api/documents` | Auth | Lists vault documents scoped by role |
| | `POST` | `/api/documents` | Auth | Registers uploaded file metadata & computes size |
| | `DELETE` | `/api/documents/:id` | Auth | Removes document with ownership validation |
| | `GET` | `/api/files/download/:filename` | Public | Serves simulated verified enterprise file download |
| **System & AI** | `GET` | `/api/notifications` | Auth | Fetches user notifications |
| | `POST` | `/api/notifications/:id/read` | Auth | Marks notification as read |
| | `GET` | `/api/logs` | Admin | Returns rolling activity audit log |
| | `GET` / `PUT` | `/api/settings` | Public / Admin | Reads or updates chatbot prompt & email templates |
| | `GET` | `/api/reports` | Admin | Aggregates revenue, conversion rate, and breakdowns |
| | `POST` | `/api/chat` | Public | Runs Gemini 2.5 Flash chat + intent JSON extraction |

---

## Domain Data Model

All entities are strictly typed in `src/types.ts`:

```text
User (admin | client)
 ├──< Appointment       (pending | confirmed | cancelled | completed)
 ├──< QuoteRequest      (new | in_review | waiting | quoted | accepted | rejected)
 │      └──< Quote      (sent | accepted | rejected)
 ├──< Conversation      (active | archived)
 │      └──< Message    (admin | client | system)
 ├──< ClientDocument    (metadata + download URL)
 ├──< Notification      (read flag + event payload)
 └──< ActivityLog       (rolling audit trail, capped at 200 entries server-side)

Lead                    (new | contacted | qualified | lost; priority & AI department)
SystemSettings          (websiteName, chatbotPrompt, welcomeMessage, email templates)
```

---

## Project Structure

```text
.
├── server.ts                  # Unified Express API + Vite dev/prod server entry point
├── server/
│   └── db.ts                  # File-backed JSON database class & seed bootstrapper
├── server-db.json             # Persisted server-side dataset (auto-loaded/saved)
├── src/
│   ├── main.tsx               # React 19 root mount
│   ├── index.css              # Tailwind CSS v4 theme tokens & typography config
│   ├── types.ts               # Shared TypeScript interfaces for client & server
│   ├── clientDb.ts            # localStorage persistence adapter for sandbox mode
│   ├── App.tsx                # Application shell, routing state, auth & notifications
│   ├── assets/images/         # Technical documentation & showcase visuals
│   └── components/
│       ├── Navbar.tsx         # Role-aware top navigation & notification badge
│       ├── Footer.tsx         # Corporate footer & navigation links
│       ├── HomeView.tsx       # Landing hero, metrics, and value proposition
│       ├── ServicesView.tsx   # Tabbed vertical catalog (Dev, Recruitment, Outsourcing)
│       ├── AboutView.tsx      # Mission & company overview
│       ├── ContactView.tsx    # Direct lead-capture form
│       ├── PortalView.tsx     # Authenticated client workspace
│       ├── AdminView.tsx      # CRM table, Recharts analytics, quoting & system config
│       └── AIChatbot.tsx      # Floating AI consulting widget + inline lead scoper
├── index.html                 # HTML entry point with synced SEO & OpenGraph metadata
├── metadata.json              # App manifest & server-side Gemini capability flags
├── tsconfig.json              # TypeScript compiler configuration
├── vite.config.ts             # Vite + React + Tailwind v4 configuration
├── package.json               # Scripts & dependencies
└── .env.example               # Environment variable template
```

---

## Local Development

### Prerequisites

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`
- *(Optional)* A **Google Gemini API Key** to enable live LLM lead scoring & chat intent parsing (the server degrades gracefully to rule-based heuristics without one).

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and set GEMINI_API_KEY="your_api_key"

# 3. Start full-stack dev server (Express + Vite middleware on http://localhost:3000)
npm run dev
```

### NPM Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts `server.ts` via `tsx` with Vite middleware mounted on port `3000` |
| `npm run build` | Compiles frontend (`vite build`) and bundles server (`esbuild` → `dist/server.cjs`) |
| `npm start` | Runs the production CommonJS bundle (`node dist/server.cjs`) |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist/`) |

### Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Optional | Server-side key for `@google/genai` (`gemini-2.5-flash`). Never exposed to the browser bundle. |
| `APP_URL` | Optional | Canonical deployment URL for self-referential links and callbacks. |

### Demo Accounts (Seeded Sandbox Data)

> These credentials exist **strictly** for local/sandbox evaluation.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ebi.com` | `admin123` |
| **Client** | `client@acme.com` | `client123` |

---

## Security & Production Roadmap

As part of engineering due diligence, this portfolio project explicitly separates **implemented sandbox behavior** from **production hardening requirements**:

- **Authentication & Passwords** — Replace raw `userId` Bearer tokens and plaintext seed passwords with `bcrypt`/`argon2` hashing, signed short-lived JWTs + rotating refresh tokens (or session cookies with `HttpOnly`, `SameSite`, `Secure`), and real email-backed password resets.
- **Database & Concurrency** — Migrate `server/db.ts` (`server-db.json`) and `clientDb.ts` (`localStorage`) to a transactional relational database (e.g., **PostgreSQL** via Drizzle or Prisma) with atomic writes, indexes, and schema migrations.
- **File Storage** — Replace simulated base64/text downloads (`/api/files/download/:filename`) with pre-signed **S3 / Cloud Storage** uploads, MIME allow-listing, size caps, and malware scanning.
- **API Hardening** — Add `zod` request schema validation on every route, `helmet` security headers, rate limiting (`express-rate-limit`) on `/api/auth/*` and `/api/chat`, and strict CORS policies.
- **Observability & Testing** — Add unit/integration tests (Vitest + Supertest), Playwright E2E flows, structured logging (Pino), and CI checks running `tsc --noEmit --noUnusedLocals` + `npm run build`.
- **Single-Source Frontend** — Wire `src/` views directly to the Express REST API (with React Query/TanStack Query caching) and remove the browser-only `clientDb.ts` layer.

---

## Build & Quality Notes

- **Type Safety**: Verified clean under `npx tsc --noEmit` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`.
- **Bundle Architecture**: Client code compiles via Vite 6; server code bundles cleanly to CommonJS via `esbuild` with externalized `node_modules` and source maps.
- **CSS**: Built with Tailwind CSS v4 CSS-first `@theme` configuration (`src/index.css`) and zero runtime CSS-in-JS overhead.

---

<div align="center">

*Built with TypeScript, React 19, Express, Tailwind CSS v4, Recharts, and Google Gemini 2.5 Flash.*

</div>
