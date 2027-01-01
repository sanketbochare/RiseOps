# RiseOps — AI Development Environment

> **Purpose:** Control plane for Code0 during the 2-day RiseOps MERN sprint.
> **Core Rule:** Never guess architecture, UI, or scope. Every change must trace back to the files in this folder.

---

## Mandatory Read Order (Before Writing Code)

1. `.ai/context/project-context.md` — Product workflow, 6 MongoDB models, 4 views, and strict out-of-scope list.
2. `.ai/standards/code-standards.md` — Express 5, ES Modules, Zod, error envelopes, and React conventions.
3. `.ai/standards/design-system.md` — Linear-style dark workspace tokens, layout shell, and anti-slop UI rules.

## Agents & Commands

- **Building a Feature:** Load `.ai/agents/builder.md` and execute `.ai/commands/build-feature.md`.
- **Reviewing / Debugging:** Load `.ai/agents/critic.md` to audit concurrency, state transitions, handoff safety, and security.

## Non-Negotiable Sprint Rules

- **Vertical Slices Only:** Build **Backend → Frontend → Test** for one feature at a time. Never build the entire backend before touching React.
- **Line-by-Line Understanding:** The developer must be able to defend every line in a technical interview. Always explain each block of code after writing it.
- **Zero Scope Creep:** Do NOT add Email OTP, Brevo, Forgot Password, WebSockets, or extra pages.
