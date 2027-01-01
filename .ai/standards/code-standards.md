# Code & Architecture Standards — RiseOps

> **Reference Pattern:** Clean layered Express 5 API + minimalist React/Vite SPA.
> **Goal:** Code that a senior engineer can read in 2 minutes and the developer can explain line by line.

---

## 1. Backend Standards (`server/src/`)

### Module & Runtime Rules

- **ES Modules (`"type": "module"`):** Use `import` / `export` everywhere. Always include explicit `.js` extensions on relative imports (e.g., `import User from "../models/User.js"`).
- **Express 5 (`^5.3.0`):** Async route handlers automatically forward rejected promises to the global error middleware. Do NOT install `express-async-handler` or wrap every controller in boilerplate `try/catch`—only use `try/catch` when handling a specific recoverable error (such as MongoDB duplicate key error `11000` during webhook deduplication).

### Strict Separation of Responsibilities

| Layer           | Folder         | Responsibility                                                                                   | Strictly Forbidden                     |
| :-------------- | :------------- | :----------------------------------------------------------------------------------------------- | :------------------------------------- |
| **Routes**      | `routes/`      | Define URLs, attach `auth` / `validate` middleware, call controller.                             | Business logic, DB queries.            |
| **Validators**  | `validators/`  | Zod schemas validating `req.body` / `req.params`.                                                | DB calls, side effects.                |
| **Controllers** | `controllers/` | Extract validated inputs, call service, send standardized JSON response.                         | Mongoose queries, state-machine logic. |
| **Services**    | `services/`    | Core business logic, state transitions, ownership checks, Mongoose queries, `AuditEvent` writes. | `req` / `res` objects.                 |
| **Models**      | `models/`      | Mongoose schemas, indexes (including partial unique index), timestamps.                          | HTTP logic.                            |
| **Middleware**  | `middleware/`  | JWT verification, Zod request validation, global error handler, rate limiting.                   | Feature-specific business logic.       |

### Standardized API Envelope (Mandatory)

Every endpoint must return one of these two shapes:

```json
// Success (200 / 201)
{
  "success": true,
  "message": "Incident acknowledged successfully",
  "data": {}
}

// Failure (400 / 401 / 403 / 404 / 409 / 500)
{
  "success": false,
  "message": "Incident cannot be acknowledged in its current state",
  "errors": []
}
```
