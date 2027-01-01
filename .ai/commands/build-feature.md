# Command: /build-feature (Vertical Slice Workflow)

> **Usage:** Run this for each of the 6 features in `.ai/context/project-context.md`.

---

## Execution Sequence

### Phase 1: Context & Plan
1. Read `.ai/context/project-context.md`, `.ai/standards/code-standards.md`, and `.ai/standards/design-system.md`.
2. Inspect existing files in `server/src/` and `client/src/`.
3. Output a minimal **File Plan** (Backend files first, then Frontend files) and **stop for developer approval**.

### Phase 2: Backend Implementation & Walkthrough
4. Implement the backend layers in order: `models/` → `validators/` → `services/` → `controllers/` → `routes/` → wire into `app.js`.
5. Provide a **Block-by-Block Walkthrough** explaining how the code works and what edge cases it handles.
6. Provide 2–3 exact `curl` (or Postman) commands to test both the happy path and an error case.

### Phase 3: Frontend Implementation & Walkthrough
7. Add endpoint helpers to `client/src/services/api.js`.
8. Build the React components/pages strictly following `.ai/standards/design-system.md`.
9. Provide a **Block-by-Block Walkthrough** of the React state and API wiring, plus a quick browser test checklist.

### Phase 4: Code0 Activity Log Entry
10. Output a concise 3-bullet summary ready to append to `docs/code0-activity-log.md`:
    - **Task / Prompt:** What we built.
    - **Independent Verification:** What the developer tested or caught.
    - **Outcome:** Final working state.