# RiseOps — Complete Project Context & Development Instructions (2-Day Vertical-Slice MVP)

## 1. Project Overview
- **Project Name:** RiseOps
- **Project Category:** Incident Response, Ownership & Recovery Management Platform
- **Tagline:** When systems fall, we help them rise.
- **Timeline:** Strict **2-day sprint** (1–2 January 2027).

### Primary Objective
RiseOps is a web-based MERN platform that helps software development and operations teams manage system failures, coordinate incident investigation, deterministically assign responsibility, explicitly transfer ownership, and maintain a complete chronological record of incident resolution.

Modern applications experience failures such as payment gateway failures, API downtime, database connectivity issues, authentication failures, server errors, and performance degradation. Detecting an alert is only the first step—teams need to know who owns it, whether it has been acknowledged, what investigation has happened, whether ownership was transferred, and how it was resolved.

This is a Software Developer Intern technical assessment for **Frigga Cloud Private Limited**. It must demonstrate:
- Practical problem-solving and clean MERN full-stack architecture.
- Reliable backend business logic (concurrency-safe deduplication, strict state machine, explicit handoffs).
- Secure authentication, Zod validation, and consistent error handling.
- Meaningful backend workflow testing.
- **Complete line-by-line understanding by the developer.**

**Core Delivery Rule:** We are building **feature-by-feature (vertical slices)**. For every feature, we build its **Backend first**, then immediately build and wire its **Frontend**, test the full flow together, and understand every block of code before moving to the next feature.

---

## 2. Product Workflow
### Step 1: Monitoring alert received
A monitoring system detects a failure and sends an alert to RiseOps via a simulated `POST /api/webhooks/alerts` endpoint (and a "Simulate Alert" button on the dashboard).
Example payload:
- `serviceName` (or `serviceId`): Payment Gateway
- `title`: Payment API Failure
- `severity`: Critical (`Low` | `Medium` | `High` | `Critical`)
- `description`: Payment requests are failing.
- `source`: Simulated monitoring system

### Step 2: Alert processing, deduplication, and deterministic assignment
The backend must:
1. Validate the incoming payload with Zod.
2. Identify the associated service from the Service Ownership Registry.
3. Prevent duplicate active incidents—even under concurrent webhook requests—using a **MongoDB partial unique index** on `{ service: 1, fingerprint: 1 }` where `status !== "Resolved"`.
4. If an active incident already exists, increment its `occurrenceCount` and log the deduplicated alert.
5. Otherwise, create a new incident and **deterministically assign it to the service's configured `primaryEngineer`**. (Never use AI or randomness to guess ownership.)
6. Record the creation or deduplication event in `AuditEvent`.

### Step 3: Engineer acknowledges & investigates
The assigned engineer views the incident, acknowledges it, starts investigation, and adds chronological investigation notes (symptoms, possible causes, actions performed, next steps).
- **Statuses:** `Open`, `Acknowledged`, `Investigating`, `Handoff Pending`, `Resolved`.
- **Strict State Machine:** The backend must validate every status transition:
  - `Open` → `["Acknowledged"]`
  - `Acknowledged` → `["Investigating", "Handoff Pending"]`
  - `Investigating` → `["Handoff Pending", "Resolved"]`
  - `Handoff Pending` → `["Investigating"]` (via accept or reject handoff)
  - `Resolved` → `[]`

### Step 4: Explicit incident handoff
If the assigned engineer cannot resolve an incident, they request a handoff to another engineer with:
- `reason`
- `investigationContext`
- `nextAction`

**Critical Rule:** A handoff request moves the incident to `Handoff Pending` but **must NOT silently transfer ownership**. Ownership changes to `toEngineer` **only** when the receiving engineer explicitly accepts the handoff. Both acceptance and rejection return the incident to `Investigating` and record an `AuditEvent`.

### Step 5: Resolution
The responsible engineer resolves the incident. Resolution **must require**:
- `rootCause`
- `resolutionSummary`

The incident moves to `Resolved`, sets `resolvedAt`, and preserves its full chronological `AuditEvent` history.

### Step 6: Operational dashboard & analytics
The dashboard calculates real stats directly from MongoDB (never hardcoded):
- Total, Open, Investigating, Critical, and Resolved incident counts.
- Service-wise incident distribution.
- Live filterable incident and alert list.

---

## 3. Technology Stack
- **Frontend:** React, Vite, JavaScript, React Router, Axios, CSS, Lucide React.
- **Backend:** Node.js (ES Modules `"type": "module"`), Express 5 (`^5.3.0`), JavaScript, MongoDB, Mongoose, Zod, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`.
- **Database:** MongoDB Atlas (already configured in `server/.env`).
- **Source Control:** Public GitHub repository (`RiseOps`).
- **Note on Express 5:** Express 5 automatically forwards rejected promises from `async` route handlers to the global error-handling middleware.

---

## 4. Authentication and Security
RiseOps implements its own straightforward, secure JWT authentication system (no third-party auth providers, no Email OTP, no Forgot/Reset Password in this 2-day MVP):
- **Registration (`POST /api/auth/register`):** Validate `name`, `email`, `password` with Zod → check duplicate email → hash password with `bcryptjs` (never plain text or reversible encryption) → create user → return JWT + user object.
- **Login (`POST /api/auth/login`):** Validate input → find user → compare password with `bcryptjs` → return JWT + user object.
- **Current User (`GET /api/auth/me`):** Protected route returning authenticated user details.
- **Security Rules:**
  - Keep credentials in `server/.env`; never commit `.env`.
  - Validate all incoming API payloads with Zod.
  - Protect all operational routes with JWT authentication middleware and verify authorization on the backend.
  - Apply `express-rate-limit` on authentication endpoints.
  - Never expose stack traces, password hashes, or database credentials in API responses.

---

## 5. Database Architecture (6 Collections Only)
Use MongoDB with Mongoose. Create models progressively as each feature is built:

1. **User:** `name`, `email` (unique), `passwordHash`, `role` (`Admin` | `Engineer`, default `Engineer`), `createdAt`, `updatedAt`.
2. **Service:** `name` (unique), `description`, `primaryEngineer` (ref `User`), `backupEngineer` (ref `User`), `status` (`Healthy` | `Degraded` | `Down`), `createdAt`, `updatedAt`.
3. **Alert:** `service` (ref `Service`), `title`, `description`, `severity`, `source`, `fingerprint`, `processedStatus` (`Created` | `Deduplicated`), `incident` (ref `Incident`), `receivedAt`.
4. **Incident:** `incidentNumber` (e.g., `INC-1001`), `title`, `description`, `service` (ref `Service`), `fingerprint`, `severity`, `status`, `assignedEngineer` (ref `User`), `originatingAlert` (ref `Alert`), `occurrenceCount` (default `1`), `investigationNotes` (`[{ author, note, createdAt }]`), `rootCause`, `resolutionSummary`, `resolvedAt`, `createdAt`, `updatedAt`.
   - **Required Index:** Partial unique index on `{ service: 1, fingerprint: 1 }` with `partialFilterExpression: { status: { $ne: "Resolved" } }` to prevent race-condition duplicates.
5. **Handoff:** `incident` (ref `Incident`), `fromEngineer` (ref `User`), `toEngineer` (ref `User`), `reason`, `investigationContext`, `nextAction`, `status` (`Pending` | `Accepted` | `Rejected`), `requestedAt`, `respondedAt`.
6. **AuditEvent:** `incident` (ref `Incident`), `actor` (ref `User`, nullable for system actions), `action`, `description`, `metadata`, `createdAt`.

---

## 6. Consolidated Frontend Views (4 Views Only)
Keep the UI clean, minimalist, and directly wired to backend endpoints:
1. **Auth Page (`/login`, `/register`):** Login, Registration, and a visible demo credentials hint for reviewers.
2. **Dashboard & Alerts (`/`):** KPI stat cards (Total, Open, Investigating, Critical, Resolved), one-click **"Simulate Critical Alert"** button (triggers real `POST /api/webhooks/alerts`), and a filterable Incident/Alert table (filter by severity, status, service).
3. **Incident Detail Workspace (`/incidents/:id`):** Full incident details, status progression buttons (Acknowledge, Start Investigation), investigation notes feed + add note form, chronological `AuditEvent` timeline, Request Handoff modal, and Resolve Incident modal.
4. **Services & Handoffs (`/services`, `/handoffs` or tabbed view):** Service ownership registry (list + create service) and Handoff Center (incoming pending handoffs with Accept/Reject buttons + outgoing handoff history).

---

## 7. Directory Structure
The repository is already initialized with `client/` (React + Vite) and `server/` (Express 5 + Mongoose + ES Modules):
```text
RiseOps/
├── client/src/
│   ├── components/
│   ├── context/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   └── App.jsx
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── seed/
│   └── tests/
└── docs/