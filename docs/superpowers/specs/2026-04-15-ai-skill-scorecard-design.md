# AI Skill Scorecard — Design Spec

**Date:** 2026-04-15
**Status:** Approved

---

## 1. Overview

A public-facing, fully static web tool that lets any engineer rate the maturity of their AI feature/skill in under 3 minutes. The tool produces a structured score across 10 dimensions, a clear classification label, specific gap recommendations, and a shareable screenshot card designed for LinkedIn.

**Goal:** Shift the engineering community from "build more AI" to "build better AI systems."

---

## 2. Audience & Distribution

- **Primary audience:** Broader engineering community — any engineer building AI features
- **Distribution:** Public website, designed to spread organically via LinkedIn sharing
- **No login required.** No backend. No accounts.

---

## 3. App Flow (5 Screens)

```
Landing → Context → Questions (×10) → Results → Share Card
```

| Screen | Purpose |
|--------|---------|
| 1. Landing | Bold hero, CTA, 3 trust signals |
| 2. Context | Skill name + 1-line description (optional) |
| 3. Questions | One question at a time, 3-choice answers, inline insight after each |
| 4. Results | Score, classification, phase breakdown, top 3 gaps |
| 5. Share Card | Screenshot-ready branded card for LinkedIn |

---

## 4. Technical Architecture

**Stack:**
- Next.js (static export)
- Tailwind CSS
- Framer Motion (screen transitions)
- Recharts (phase score bars)

**Data & State:**
- Questions defined in `questions.json` (config-driven, easy to update)
- All scoring computed client-side
- `localStorage` saves in-progress state (resume if tab is closed)
- No backend, no database, no user accounts

**Deployment:**
- Static hosting (Vercel, Netlify, or GitHub Pages)
- Domain: TBD

**Sharing:**
- Results page includes a visually designed Share Card
- User screenshots the card and posts manually to LinkedIn
- No OG image generation, no shareable URL with encoded state

---

## 5. Visual Direction

**Bold & Branded** — designed to stand out on a LinkedIn feed.

- Dark background (`#0f0f1a`)
- Gradient accents: indigo → purple → pink (`#6366f1` → `#a855f7` → `#ec4899`)
- Heavy typography (font-weight 900 for scores and headlines)
- Pill badges for classification labels
- Smooth transitions between question screens (Framer Motion)
- Subtle glows and radial gradients for depth

---

## 6. Question Framework

10 dimensions grouped into 4 narrative phases. Each question has a title, a 1-line description, and 3 answer tiers.

### Answer Tiers (consistent across all questions)
| Tier | Score | Meaning |
|------|-------|---------|
| Experimental | 0–3 | Early stage, ad-hoc |
| Developing | 4–7 | Partial implementation |
| Production-grade | 8–10 | Fully considered, operational |

### Phase 1 — Foundations (Q1–3)
| # | Dimension | Question |
|---|-----------|---------|
| 1 | Problem Clarity | Is the problem clearly defined and measurable? |
| 2 | Architecture Impact | Was system design (APIs, DB, infra) considered before building? |
| 3 | Reusability | Is this a reusable component or a one-off implementation? |

### Phase 2 — Operations (Q4–6)
| # | Dimension | Question |
|---|-----------|---------|
| 4 | Observability | Do you have metrics, logs, and evaluations tracking this system? |
| 5 | Reliability & Guardrails | Are there fallbacks, retries, and failure safeguards in place? |
| 6 | Cost & Token Efficiency | Is token usage and cost actively optimized? |

### Phase 3 — Scale (Q7–8)
| # | Dimension | Question |
|---|-----------|---------|
| 7 | Complexity Awareness | Has scalability (users, data, tokens) been deliberately considered? |
| 8 | Latency & UX | Is response time acceptable and monitored for users? |

### Phase 4 — Intelligence (Q9–10)
| # | Dimension | Question |
|---|-----------|---------|
| 9 | Memory & Learning | Does the system retain or reuse past knowledge? |
| 10 | Compounding Value | Will this make future systems faster or better? |

### Inline Insights
After each answer, a 1-line insight is shown before the user advances. Insights are rule-based per answer tier. Example:
- Memory & Learning → Experimental: *"Your system is stateless — you're missing compounding gains from past interactions."*
- Observability → Developing: *"You can see what happened but not why. Evals turn logs into learning."*

---

## 7. Scoring Model

### Per-dimension scoring
| Tier selected | Score |
|---------------|-------|
| Experimental | 2 |
| Developing | 6 |
| Production-grade | 10 |

Max possible per dimension = 10. Max total = 100.

### Phase scores
Each phase displays as a percentage progress bar: (sum of dimension scores in phase) ÷ (max possible for phase) × 100.
Phases have unequal question counts (3/3/2/2), so raw X/10 labels are not shown — only the bar.

### Total score
Sum of all 10 dimension scores (max 100).

### Classification
| Score | Label |
|-------|-------|
| 0–40 | ⚠️ Experimental Chaos |
| 41–70 | ⚙️ Emerging Structure |
| 71–90 | ✅ Production Ready |
| 91–100 | 🚀 System-Level AI |

---

## 8. Results Page

1. **Score hero** — Large gradient number (e.g. `62`) + `/100` + classification badge
2. **Phase breakdown** — 4 horizontal progress bars (Foundations, Operations, Scale, Intelligence), each showing % of max possible for that phase
3. **Top 3 gaps** — The 3 lowest-scoring dimensions, each with a specific rule-based recommendation
4. **CTA** — "See Share Card →" button

---

## 9. Share Card

A fixed-ratio (1200×630) section on the results page, designed to look great when screenshotted.

**Layout:**
- Left column: large score number + classification badge
- Vertical divider
- Right column: skill name, phase breakdown bars (4 rows), site URL

**Styling:** Dark gradient background, purple glow, heavy typography, gradient score number.

**Site URL shown on card:** TBD (domain not yet decided).

---

## 10. What's Out of Scope (MVP)

- AI-assisted evaluation
- Shareable URL with encoded results
- OG image generation (server-side)
- User accounts or saved history
- Benchmarking across users
- GitHub/log integrations
- Export to PDF

---

## 11. Success Criteria

- Engineers complete the flow in under 3 minutes
- Gaps are immediately understood without explanation
- Share cards get posted on LinkedIn
- Tool triggers internal discussions on AI quality
