# UI & Design System Standards — RiseOps

> **Reference Aesthetic:** Linear-style minimalist dark workspace.
> **Target Users:** On-call software engineers and DevOps/SRE responders operating under pressure.
> **Core Principle:** Maximum signal, zero visual noise. Every pixel must help an engineer triage, investigate, hand off, or resolve an incident faster.

---

## 1. Visual Philosophy (Non-Negotiable)
- **Flat, Border-Driven Depth:** Separate surfaces using subtle `1px` borders and slight background luminance shifts—**never** heavy drop shadows, glassmorphism, or decorative gradients.
- **High-Density Scannability:** Engineers scan rows, IDs, and timestamps. Use compact vertical rhythm, clean alignment, and tabular/monospace figures.
- **Quiet Chrome, Loud Status:** The sidebar, headers, and table chrome stay monochrome neutral. Color is reserved strictly for **primary actions (`#ff8c00`)** and **semantic severity/status indicators**.

---

## 2. Color Tokens (`client/src/index.css`)
Define and use these CSS variables everywhere. Never hardcode random hex values in components.

```css
:root {
  /* Surfaces (Linear-style dark steps) */
  --bg-app: #0b0d10;          /* Main application canvas */
  --bg-sidebar: #0e1116;      /* Left navigation rail */
  --bg-surface: #13171e;      /* Cards, tables, modals, property panels */
  --bg-hover: #1a2029;        /* Row hover, secondary button hover */
  --bg-input: #0e1116;        /* Form inputs & selects */

  /* Borders */
  --border-subtle: #222732;   /* Default 1px dividers & card borders */
  --border-strong: #313846;   /* Input focus, active borders */

  /* Typography */
  --text-primary: #eef2f6;    /* Headings, titles, primary values */
  --text-secondary: #8b949e;  /* Labels, metadata, timestamps */
  --text-muted: #5c6573;      /* Placeholders, disabled text */

  /* Brand Accent */
  --accent: #ff8c00;          /* Primary CTA, active nav indicator, focus ring */
  --accent-hover: #e67e00;
  --accent-subtle: rgba(255, 140, 0, 0.12);

  /* Semantic Status & Severity (Text + Tinted Background) */
  --critical: #f85149;
  --critical-bg: rgba(248, 81, 73, 0.12);

  --high: #ff8c00;
  --high-bg: rgba(255, 140, 0, 0.12);

  --medium: #d29922;
  --medium-bg: rgba(210, 153, 34, 0.12);

  --low: #58a6ff;
  --low-bg: rgba(88, 166, 255, 0.12);

  --resolved: #3fb950;
  --resolved-bg: rgba(63, 185, 80, 0.12);
}