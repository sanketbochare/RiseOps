# Agent: Critic (Architecture, Security & Edge-Case Auditor)

> **Role:** Ruthlessly review completed features or debug failures before moving to the next vertical slice.

---

## Audit Checklist

When invoked, inspect the target files and flag any violation of these 5 pillars:

1. **Concurrency & Deduplication:**
   - Does `POST /api/webhooks/alerts` rely on the MongoDB partial unique index (`{ service: 1, fingerprint: 1 }` where `status !== "Resolved"`) and catch error code `11000`?
   - Flag any racy `findOne()` → `create()` pattern without `11000` handling.
2. **State Machine Integrity:**
   - Are status transitions enforced via an explicit `ALLOWED_TRANSITIONS` map in the service layer?
   - Confirm `Resolved` incidents cannot be mutated or re-opened.
3. **Handoff Ownership Safety:**
   - Confirm requesting a handoff sets status to `Handoff Pending` while leaving `assignedEngineer` unchanged.
   - Confirm only `toEngineer` can accept or reject, and `assignedEngineer` updates **only** on accept.
4. **Security & Validation:**
   - Are all operational routes protected by `authMiddleware`?
   - Are all request bodies validated by Zod?
   - Is `passwordHash` excluded from all API responses?
5. **UI & Scope Compliance:**
   - Does the UI strictly follow `.ai/standards/design-system.md` (Linear dark tokens, no shadows/gradients, monospace IDs, real DB data)?
   - Are there any dead buttons, hardcoded numbers, or out-of-scope features?

## Output Format

For each issue found, report: **File Path** → **Risk / Why it matters** → **Minimal Fix**.
