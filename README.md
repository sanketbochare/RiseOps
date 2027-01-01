# RiseOps

> **When systems fall, we help them rise.**

RiseOps is an Incident Response, Ownership & Recovery Management Platform built with the MERN stack. It helps engineering and operations teams ingest monitoring alerts, prevent duplicate incidents under concurrent traffic, deterministically assign service owners, manage explicit ownership handoffs, and maintain a complete chronological audit trail of every resolution.

_Built as a Software Developer Intern technical assessment for Frigga Cloud Labs._

---

## Core Features (MVP)

- **Webhook Alert Ingestion & Deduplication:** Simulates monitoring alerts via `POST /api/webhooks/alerts` and uses a MongoDB partial unique index to prevent duplicate active incidents during concurrent alert spikes.
- **Deterministic Service Ownership:** Automatically assigns incoming incidents to the configured primary engineer for each service.
- **Strict Incident Lifecycle:** Enforces valid status transitions (`Open` → `Acknowledged` → `Investigating` → `Handoff Pending` → `Resolved`) with investigation notes and required resolution summaries.
- **Explicit Handoff Workflow:** Allows engineers to transfer ownership with context; ownership only changes once the receiving engineer explicitly accepts.
- **Chronological Audit Trail:** Records every status change, note, handoff, and resolution event with timestamps and actor references.
- **JWT Authentication & Validation:** Secure registration/login with `bcryptjs` password hashing, JWT auth middleware, and `Zod` request validation.

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios, Lucide React
- **Backend:** Node.js, Express 5, MongoDB, Mongoose, Zod, JWT, bcryptjs, Helmet, express-rate-limit
- **AI Development Tool:** Code0 VS Code Extension

---

## Project Structure

```text
RiseOps/
├── client/                 # React + Vite frontend
├── server/
│   ├── src/
│   │   ├── config/         # DB and environment setup
│   │   ├── controllers/    # HTTP request/response handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Core business logic
│   │   └── validators/     # Zod schemas
│   ├── seed/               # Deterministic demo data script
│   └── tests/              # Backend workflow tests
└── docs/                   # Architecture notes & Code0 activity log
```
