# Phase 0: Prerequisites & Architectural Foundation — File Plan

## Overview
This plan creates the backend core plumbing, all 7 Mongoose models, and frontend core plumbing for RiseOps. All changes follow the strict standards from `.ai/standards/code-standards.md` and `.ai/standards/design-system.md`.

---

## A. Backend Core Plumbing (`server/src/`)

### 1. `utils/AppError.js`
**What is this?** A custom error class that extends JavaScript `Error` to carry `message` and `statusCode` properties, enabling consistent error responses across the Express 5 API.

**What does it do?** Provides a structured way to throw errors with HTTP status codes. All controllers throw `AppError` instead of raw `Error` instances, ensuring the global error handler can return the standardized `{ success: false, message, errors? }` envelope.

**Why are we using this?** Express 5's async route handler promise rejection forwarding will pass errors to the global middleware. By using `AppError` with explicit `statusCode`, we avoid exposing stack traces and can return appropriate HTTP status codes (400, 401, 403, 404, 409, 500).

**What are the other choices?**
- Raw `throw new Error(...)` — loses status code information, forces the handler to inspect error messages.
- `express-async-handler` wrapper — adds boilerplate; Express 5 natively handles async promise rejections, so this is unnecessary.
- Custom error objects without a class — inconsistent across codebase, harder to catch specifically.

**Why this over alternatives?** The `AppError` class is a minimal, focused pattern that works natively with Express 5's promise rejection forwarding. It centralizes error structure and prevents stack traces from leaking in API responses.

---

### 2. `middleware/errorHandler.js`
**What is this?** The global Express 5 error-handling middleware that catches all async errors from route handlers and returns standardized JSON responses.

**What does it handle?**
- `AppError` instances — returns `{ success: false, message, errors? }` with the error's `statusCode`.
- Zod validation errors — extracts error details from `error.errors` array.
- Mongoose `CastError` — invalid ObjectId formats in URLs.
- MongoDB duplicate key error `11000` — concurrency-safe deduplication conflicts.
- All other errors — returns 500 with generic message, never exposing stack traces.

**Why are we using this?** Express 5 automatically forwards rejected promises from async route handlers to error middleware. This single handler replaces per-controller `try/catch` boilerplate, ensuring every endpoint returns the same envelope shape.

**What are the other choices?**
- Per-controller `try/catch` — repetitive, error-prone, misses edge cases (e.g., duplicate key errors).
- Using `express-async-handler` — unnecessary boilerweight with Express 5.
- Returning raw error messages — violates security rule "never expose stack traces or raw DB errors."

**Why this over alternatives?** Centralized, handles all required error types per the design spec, and enforces the standardized API envelope across the entire backend.

---

### 3. `middleware/validate.js`
**What is this?** Reusable Zod validation middleware for `req.body` and `req.params`. Attaches validated data to `req.validatedBody` or `req.validatedParams`.

**Express 5 Rule:** Never overwrite `req.query` (it is a read-only getter in Express 5). If validating query params, attach them to `req.validatedQuery`.

**What does it do?** Validates incoming request data against a Zod schema. On success, attaches the parsed/transformed value to `req.validatedBody` or `req.validatedParams` and calls `next()`. On failure, sends `{ success: false, message, errors }` response with status 400 and calls `next()` (or returns early).

**Why are we using this?** Separates validation from controller logic, follows the layered architecture (routes → validators → controllers), and ensures all incoming data is sanitized and validated before business logic runs.

**What are the other choices?**
- Validating inside controllers with `try/catch` — duplicates code, mixes concerns.
- Using Joi or Ajv — extra dependency; Zod is already a dependency and has excellent Express middleware patterns.

**Why this over alternatives?** Zod is already in `package.json`, provides schema composition, type safety, and auto-generated error messages. The Express 5 `req.query` read-only constraint is explicitly handled.

---

### 4. `app.js`
**What is this?** The central Express application file that mounts the 404 fallback route and the global `errorHandler` middleware.

**What does it do?**
- Mounts `helmet()`, `cors()`, `express.json()` (from the base file or can be here).
- Adds a catch-all 404 route: `GET *` and `POST *` etc. that returns `{ success: false, message: "Not Found" }` with status 404.
- Mounts the global `errorHandler` middleware last (after all routes).

**Why are we using this?** Ensures every unmatched route returns the standardized error envelope, and the error handler is always the last middleware so it catches everything.

**What are the other choices?**
- Defining 404 in each route file — inconsistent, misses edge cases.
- Mounting errorHandler before routes — would catch routes before they execute.

**Why this over alternatives?** Single source of truth for the 404 response and middleware ordering. Express 5 requires the error handler to be registered after all routes.

---

## B. All 7 Complete Mongoose Models (`server/src/models/`)

### 5. `models/Counter.js`
**What is this?** Atomic sequence counter model for generating unique `incidentNumber` values (`INC-1001`, `INC-1002`, ...) safely under concurrent webhooks.

**What does it do?** Exports a `findByIdAndUpdate` with `$inc` pattern that atomically increments the `seq` field. The incident service uses this to generate the next incident number without race conditions.

**Why are we using this?** MongoDB does not auto-increment. `findByIdAndUpdate` with `$inc` provides atomic increment across concurrent requests. A separate model (not a simple function) allows reuse across seeds and APIs.

**What are the other choices?**
- `Model.count()` + manual math — not atomic, race conditions under concurrent webhooks.
- `MongoDB auto-increment` package — extra dependency; native `findByIdAndUpdate` with `$inc` is simpler and already supported by Mongoose.
- Separate utility function — harder to manage schema and state consistency.

**Why this over alternatives?** The model pattern encapsulates the increment logic with a schema, making it reusable and testable. The `findByIdAndUpdate` with `$inc` is the standard Mongoose pattern for atomic sequences.

---

### 6. `models/User.js`
**What is this?** User model with `name`, `email` (unique, lowercase), `passwordHash`, `role` (`Admin` | `Engineer`, default `Engineer`), timestamps.

**What does it do?** Mongoose schema with pre-save middleware to lowercase email, unique index on email, and methods for comparing passwords (used by auth controller).

**Why are we using this?** Core authentication model. The unique lowercase email ensures no duplicate accounts. The `passwordHash` (never `password` plain text) is bcrypt'd. The `role` field controls authorization.

**What are the other choices?**
- Schema without pre-save lowercasing — would allow `User@Example.com` and `user@example.com` as different emails.
- Storing plaintext password — security violation; bcryptjs is already a dependency.
- No `role` field — would require separate authorization checks everywhere.

**Why this over alternatives?** Pre-save lowercasing + unique index is the standard pattern for email normalization. bcryptjs handles password hashing. The `role` field enables role-based access control from day one.

---

### 7. `models/Service.js`
**What is this?** Service model with `name` (unique), `description`, `primaryEngineer` (required ref `User`), `backupEngineer` (optional ref `User`; must not equal `primaryEngineer`), `status` (`Healthy` | `Degraded` | `Down`, default `Healthy`), timestamps.

**What does it do?** Mongoose schema with validation that `backupEngineer !== primaryEngineer` (custom validator), enum validation for `status`, and static/query methods as needed.

**Why are we using this?** Services are the routing target for alerts. `primaryEngineer` determines deterministic assignment. The `backupEngineer` constraint prevents configuration errors. The status enum tracks service health.

**What are the other choices?**
- No constraint on `backupEngineer !== primaryEngineer` — would allow same engineer as primary and backup, a configuration bug.
- `status` as free string — would lose semantic meaning (Healthy/Degraded/Down).
- No unique `name` — would allow duplicate service names, breaking assignment logic.

**Why this over alternatives?** The `backupEngineer` constraint encodes a critical domain rule. The enum for `status` provides typed health states. Unique `name` is essential for the deterministic webhook mapping (match by name case-insensitive).

---

### 8. `models/Alert.js`
**What is this?** Alert model with `service` (ref `Service`), `title`, `description`, `severity` (`Low` | `Medium` | `High` | `Critical`), `source`, `fingerprint`, `processedStatus` (`Created` | `Deduplicated`), `incident` (ref `Incident`), `receivedAt` (default `Date.now`).

**What does it do?** Mongoose schema for incoming monitoring alerts. The `fingerprint` is used for deduplication. `processedStatus` tracks whether the alert created a new incident or was a duplicate. The `incident` reference links back to the originating incident.

**Why are we using this?** This is the entry point for monitoring data. The `fingerprint` + partial unique index on `Service` + `fingerprint` prevents duplicate active incidents. `processedStatus` enables audit trail and deduplication logic.

**What are the other choices?**
- No `fingerprint` field — would prevent deduplication, causing duplicate incidents under normal monitoring noise.
- `processedStatus` as free string — loses the two-state machine (Created/Deduplicated) needed for audit and incident increment logic.
- No `incident` reference — would break the link from alert to incident for audit and lookup.

**Why this over alternatives?** The fingerprint + partial unique index is the core deduplication mechanism specified in the design rules. The two-state `processedStatus` is minimal and sufficient for the MVP.

---

### 9. `models/Incident.js`
**What is this?** Core incident model with:
- `incidentNumber` (unique)
- `title`, `description`
- `service` (ref `Service`)
- `fingerprint`
- `severity` (`Low` | `Medium` | `High` | `Critical`)
- Lifecycle: `status` (`Open` | `Acknowledged` | `Investigating` | `Handoff Pending` | `Resolved`, default `Open`), `isActive` (Boolean, default `true`; set to `false` when `Resolved`), `acknowledgedAt` (Date, default `null`)
- Ownership: `assignedEngineer` (ref `User`), `originatingAlert` (ref `Alert`), `occurrenceCount` (Number, default `1`)
- Investigation: `investigationNotes` (`[{ author: ref User, category: enum ["Symptom", "Cause", "Action", "Next Step", "General"] (default "General"), note: String, createdAt: Date }]`)
- Resolution: `rootCause` (String, default `null`), `actionsTaken` (String, default `null`), `resolutionSummary` (String, default `null`), `resolvedBy` (ref `User`, default `null`), `resolvedAt` (Date, default `null`), timestamps
- **CRITICAL INDEX:** MongoDB partial unique index on `{ service: 1, fingerprint: 1 }` with `{ unique: true, partialFilterExpression: { isActive: true } }`

**What does it do?** The central incident record. The partial unique index on `{ service, fingerprint }` where `isActive: true` prevents duplicate active incidents even under concurrent webhooks. The state machine validates transitions. Investigation notes track the chronological story. Resolution fields require non-empty values.

**Why are we using this?** This is the heart of RiseOps. The partial index is the key deduplication mechanism specified in the locked domain rules. The state machine enforces the zero-loop/zero-deadlock workflow. Investigation notes and resolution fields complete the incident lifecycle.

**What are the other choices?**
- Full unique index on `{ service, fingerprint }` — would prevent duplicates even for resolved incidents, which is too strict; we only want to prevent duplicates among active incidents.
- `status` as free string — would allow invalid transitions and break the state machine enforcement.
- No `partialFilterExpression` — would require application-level deduplication, which is race-condition-prone under concurrent webhooks.

**Why this over alternatives?** The partial unique index with `isActive: true` is explicitly specified in the design rules and is the only way to achieve concurrency-safe deduplication in MongoDB (since `$ne` is not supported in `partialFilterExpression`). The state machine transitions are validated in the controller/service layer.

---

### 10. `models/Handoff.js`
**What is this?** Handoff model with `incident` (ref `Incident`), `fromEngineer` (ref `User`), `toEngineer` (ref `User`), `reason`, `investigationContext`, `nextAction`, `status` (`Pending` | `Accepted` | `Rejected` | `Cancelled`, default `Pending`), `rejectionReason` (String, default `null`), `requestedAt` (default `Date.now`), `respondedAt` (Date, default `null`).

**What does it do?** Models explicit incident handoffs between engineers. A `Pending` handoff moves the incident to `Handoff Pending` status. Acceptance returns it to `Investigating`; rejection also returns it to `Investigating` with an audit event. `Cancelled` removes the handoff and returns ownership to `fromEngineer`.

**Why are we using this?** The handoff mechanism is critical for the operational workflow where the assigned engineer can transfer ownership to another engineer. The safeguards (no self-handoff, one Pending per incident, `fromEngineer` can Cancel) prevent incidents from getting stuck.

**What are the other choices?**
- No status field — would lose the Pending/Accepted/Rejected/Cancelled state machine.
- No `rejectionReason` — would lose the reason when a handoff is rejected.
- No `respondedAt` — would lose tracking of when the handoff was accepted/rejected.

**Why this over alternatives?** The status enum encodes the handoff state machine. `rejectionReason` and `respondedAt` provide the audit trail needed for the "incidents can never get stuck" requirement. The `fromEngineer` Cancel safeguard is a key domain rule.

---

### 11. `models/AuditEvent.js`
**What is this?** Audit event model with `incident` (ref `Incident`), `actor` (ref `User`, nullable for system webhook actions), `action` (enum: `INCIDENT_CREATED`, `ALERT_DEDUPLICATED`, `STATUS_CHANGED`, `NOTE_ADDED`, `HANDOFF_REQUESTED`, `HANDOFF_ACCEPTED`, `HANDOFF_REJECTED`, `HANDOFF_CANCELLED`, `INCIDENT_RESOLVED`), `description`, `metadata` (Mixed, default `{}`), `createdAt` (default `Date.now`).

**What does it do?** Records every significant action in the incident lifecycle for auditability and timeline reconstruction. The `action` enum covers all state transitions and handoff events. `actor` is nullable because system webhooks (not human engineers) generate some events. `metadata` allows flexible additional data.

**Why are we using this?** The spec requires a complete chronological record. Every state change, handoff, and resolution must be auditable. The enum of 10 actions covers all specified events. Nullable `actor` handles system-generated events.

**What are the other choices?**
- Separate collection per action type — over-engineered for MVP; one collection with enum is simpler.
- No `metadata` field — would lose flexibility for future action-specific data.
- `actor` not nullable — would require assigning a user even to system webhook events, adding complexity.

**Why this over alternatives?** One collection with an action enum is the minimal pattern for audit logging. Nullable `actor` handles the webhook case without forcing a dummy user. `metadata` as Mixed is standard Mongoose for flexible schema-later design.

---

## C. Frontend Core Plumbing (`client/src/`)

### 12. `index.css` — Update with Design-System Tokens
**What is this?** The root CSS file updating the existing `index.css` with Linear-style dark tokens from `.ai/standards/design-system.md`.

**What does it do?** Defines CSS variables: `--bg-app`, `--bg-sidebar`, `--bg-surface`, `--bg-hover`, `--bg-input`, `--border-subtle`, `--border-strong`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent`, `--accent-hover`, `--accent-subtle`, semantic severity colors (`--critical`, `--high`, `--medium`, `--low`, `--resolved`) with their background tints.

**Why are we using this?** The existing `index.css` has generic tokens (from a Vite default setup). RiseOps requires the specific Linear-style dark palette specified in the design system for visual consistency and the "maximum signal, zero visual noise" principle.

**What are the other choices?**
- Keeping the existing generic tokens — would not match the Linear aesthetic and would require every component to override colors.
- Using CSS-in-JS or Tailwind — adds complexity; pure CSS variables are minimal and work with the React setup.

**Why this over alternatives?** The design-system tokens are mandatory (non-negotiable per the sprint rules). CSS variables are the simplest way to make these tokens available to all components without prop drilling or build-step complexity.

---

### 13. `services/api.js`
**What is this?** Centralized Axios instance with `baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"` and a request interceptor attaching `Authorization: Bearer <token>` from `localStorage`.

**What does it do?** Creates an Axios instance configured with the API base URL. The request interceptor reads the JWT token from `localStorage` and sets `Authorization: Bearer <token>` on every outbound request. This eliminates the need to add the header manually in each API call.

**Why are we using this?** Centralizes API configuration, ensures every authenticated request includes the JWT token, and follows the "centralized Axios instance" pattern from the code standards. The `VITE_API_URL` env var allows different URLs for dev/production without code changes.

**What are the other choices?**
- Fetch API directly — would require adding auth headers in every call, duplicating code.
- Individual Axios instances per feature — inconsistent, harder to maintain auth state.
- No interceptor, manual header addition — verbose, error-prone, forgettable.

**Why this over alternatives?** The centralized instance is the standard pattern for MERN apps with auth. One interceptor serves all endpoints, reducing bugs from missing auth headers. The env var pattern follows the existing `db.js` and `app.js` conventions.

---