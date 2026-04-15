# AI Skill Scorecard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a public-facing, fully static web tool that lets engineers rate the maturity of their AI feature across 10 dimensions in under 3 minutes and share a branded results card on LinkedIn.

**Architecture:** Next.js static export — no server, no backend. All app state lives in React (`useState` in root `page.tsx`). `localStorage` persists in-progress state. Pure function scoring engine (tested with Jest). Framer Motion handles screen transitions.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Jest + `@testing-library/jest-dom`

---

## File Map

```
skill-rating/
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout — metadata, font, dark bg
│   │   ├── page.tsx             # Root client component — all state + screen routing
│   │   └── globals.css          # Tailwind directives + CSS custom properties
│   ├── components/
│   │   ├── LandingScreen.tsx    # Screen 1: hero, CTA, trust signals
│   │   ├── ContextScreen.tsx    # Screen 2: skill name + description inputs
│   │   ├── QuestionScreen.tsx   # Screen 3: single question, 3 choices, insight reveal
│   │   ├── ResultsScreen.tsx    # Screen 4: score hero, phase bars, top 3 gaps
│   │   └── ShareCard.tsx        # Screen 5: fixed-ratio screenshot card
│   ├── lib/
│   │   ├── types.ts             # Shared TypeScript interfaces
│   │   ├── questions.ts         # Flat question list derived from questions.json
│   │   ├── scoring.ts           # Pure functions: computeTotal, classify, computePhaseScores, getTopGaps
│   │   └── storage.ts           # localStorage helpers: saveProgress, loadProgress, clearProgress
│   └── data/
│       └── questions.json       # All 10 questions, answers, insights, phase groupings
├── __tests__/
│   ├── scoring.test.ts
│   └── storage.test.ts
├── jest.config.js
├── jest.setup.js
├── next.config.js               # output: 'export'
├── tailwind.config.ts
└── package.json
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `next.config.js`
- Create: `jest.config.js`
- Create: `jest.setup.js`
- Modify: `tailwind.config.ts`
- Modify: `tsconfig.json`

- [ ] **Step 1: Initialise Next.js project**

```bash
cd /Users/nitesh.jain/Documents/Code/skill-rating
npx create-next-app@latest . \
  --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*" \
  --no-git
```

When prompted whether to overwrite existing files, accept. When asked about Turbopack, choose No.

Expected: `success` output, `package.json` and `src/` created.

- [ ] **Step 2: Install additional dependencies**

```bash
npm install framer-motion
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @types/jest
```

Expected: `added N packages` with no errors.

- [ ] **Step 3: Configure static export**

Replace the content of `next.config.js` (or `next.config.ts` if generated) with:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
};

module.exports = nextConfig;
```

- [ ] **Step 4: Enable JSON module resolution in tsconfig**

Open `tsconfig.json`. In `"compilerOptions"`, ensure this key is present (add it if missing):

```json
"resolveJsonModule": true
```

- [ ] **Step 5: Configure Jest**

Create `jest.config.js`:

```js
const nextJest = require('next/jest');
const createJestConfig = nextJest({ dir: './' });

module.exports = createJestConfig({
  setupFilesAfterFramework: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
});
```

Create `jest.setup.js`:

```js
require('@testing-library/jest-dom');
```

Add a test script to `package.json` (under `"scripts"`):

```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 6: Add custom Tailwind colours**

Replace `tailwind.config.ts` with:

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0f0f1a',
      },
      fontWeight: {
        black: '900',
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 7: Commit scaffold**

```bash
git init
git add .
git commit -m "feat: scaffold Next.js static export with Jest"
```

---

## Task 2: Types + Data Layer

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/data/questions.json`
- Create: `src/lib/questions.ts`

- [ ] **Step 1: Create shared types**

Create `src/lib/types.ts`:

```ts
export interface AnswerOption {
  tier: 'experimental' | 'developing' | 'production';
  label: string;
  description: string;
  score: 2 | 6 | 10;
  insight: string;
}

export interface Question {
  id: string;
  dimension: string;
  question: string;
  answers: [AnswerOption, AnswerOption, AnswerOption]; // always exactly 3
}

export interface Phase {
  id: string;
  label: string;
  questions: Question[];
}

export interface QuestionsData {
  phases: Phase[];
}

export interface FlatQuestion extends Question {
  phaseLabel: string;
  phaseId: string;
}

export interface PhaseScore {
  phaseId: string;
  label: string;
  percentage: number; // 0–100
}

export interface Gap {
  dimension: string;
  score: number;
  insight: string;
}

export interface Classification {
  label: string;
  emoji: string;
}

export interface ScoreResult {
  total: number;
  classification: Classification;
  phaseScores: PhaseScore[];
  topGaps: Gap[];
}

export interface SavedProgress {
  answers: number[];
  skillName: string;
  description: string;
  currentQuestion: number;
}
```

- [ ] **Step 2: Create questions.json**

Create `src/data/questions.json`:

```json
{
  "phases": [
    {
      "id": "foundations",
      "label": "Foundations",
      "questions": [
        {
          "id": "problem-clarity",
          "dimension": "Problem Clarity",
          "question": "Is the problem clearly defined and measurable?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "The problem is vague; we're figuring it out as we go",
              "score": 2,
              "insight": "Without a clear problem definition, you can't measure success or know when to stop building."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Roughly defined, but success metrics are informal or absent",
              "score": 6,
              "insight": "You know what you're solving but not how to tell if you solved it. Add measurable success criteria."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Precisely defined with measurable success criteria and baselines",
              "score": 10,
              "insight": "Strong foundation — a well-defined problem is the most underrated engineering asset."
            }
          ]
        },
        {
          "id": "architecture-impact",
          "dimension": "Architecture Impact",
          "question": "Was system design (APIs, DB, infra) considered before building?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "Built directly without upfront design; decisions happened during implementation",
              "score": 2,
              "insight": "Ad-hoc architecture creates invisible debt. Small shortcuts become big migrations."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some design upfront, but significant decisions were made on the fly",
              "score": 6,
              "insight": "Partial design is better than none — now document the decisions that weren't planned."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Architecture was deliberated before implementation; APIs and data flows are intentional",
              "score": 10,
              "insight": "Architecture-first thinking compounds — every future change benefits from this foundation."
            }
          ]
        },
        {
          "id": "reusability",
          "dimension": "Reusability",
          "question": "Is this a reusable component or a one-off implementation?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "Hardcoded for this use case; nothing can be reused by another team or feature",
              "score": 2,
              "insight": "One-off implementations multiply fast. The next similar feature starts from scratch."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some parts are reusable but not intentionally designed that way",
              "score": 6,
              "insight": "Accidental reuse is fragile. Make the reusable parts explicit with clear interfaces."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Designed as a reusable component with a clear interface; another team could use it today",
              "score": 10,
              "insight": "Reusable components are force multipliers — your investment pays dividends across the org."
            }
          ]
        }
      ]
    },
    {
      "id": "operations",
      "label": "Operations",
      "questions": [
        {
          "id": "observability",
          "dimension": "Observability",
          "question": "Do you have metrics, logs, and evaluations tracking this system?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "No monitoring; we check logs manually when something breaks",
              "score": 2,
              "insight": "Blind systems fail silently. You won't know quality is drifting until users complain."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Basic logging in place; some dashboards but no LLM-specific evals",
              "score": 6,
              "insight": "You can see what happened but not why. Evals turn logs into learning."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Full observability: metrics, traces, LLM evals, and alerting on quality drift",
              "score": 10,
              "insight": "Full observability means you catch degradation before users do. This is table stakes at scale."
            }
          ]
        },
        {
          "id": "reliability",
          "dimension": "Reliability & Guardrails",
          "question": "Are there fallbacks, retries, and failure safeguards in place?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "No fallbacks; a model timeout or bad output breaks the whole flow",
              "score": 2,
              "insight": "LLMs fail non-deterministically. Without guardrails, every failure is a user incident."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some retry logic, but no structured fallback path or output validation",
              "score": 6,
              "insight": "Retries help but don't cover bad outputs. Add output validation and a graceful fallback."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Retries, output validation, fallback paths, and timeout handling are all in place",
              "score": 10,
              "insight": "Robust guardrails mean users rarely see your failures. That's engineering maturity."
            }
          ]
        },
        {
          "id": "cost-efficiency",
          "dimension": "Cost & Token Efficiency",
          "question": "Is token usage and cost actively optimized?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "No awareness of token counts or costs; using whatever works",
              "score": 2,
              "insight": "Token costs that seem negligible today become budget problems at scale."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Aware of costs; some prompt trimming done, but no systematic optimization",
              "score": 6,
              "insight": "Awareness is step one. Now instrument it — you can't optimize what you don't measure."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Token costs are tracked per call; prompt caching, output controls, and batching used where applicable",
              "score": 10,
              "insight": "Cost efficiency at this level means you can scale without a linear cost increase."
            }
          ]
        }
      ]
    },
    {
      "id": "scale",
      "label": "Scale",
      "questions": [
        {
          "id": "complexity-awareness",
          "dimension": "Complexity Awareness",
          "question": "Has scalability (users, data, tokens) been deliberately considered?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "Built for current load only; no thought given to 10× or 100× growth",
              "score": 2,
              "insight": "Systems that aren't designed to scale rarely survive their own success."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some scalability considered, but known bottlenecks haven't been addressed",
              "score": 6,
              "insight": "Known bottlenecks are good — unknown ones are dangerous. Document and prioritize them."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Scalability requirements are explicit; architecture handles projected load with headroom",
              "score": 10,
              "insight": "Designed-to-scale systems let you grow without emergency rewrites."
            }
          ]
        },
        {
          "id": "latency-ux",
          "dimension": "Latency & UX",
          "question": "Is response time acceptable and monitored for users?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "No latency targets; users sometimes wait with no feedback",
              "score": 2,
              "insight": "Latency without a target is UX debt. Users notice slowness before they notice quality."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Generally fast enough, but no SLOs or streaming for long responses",
              "score": 6,
              "insight": "\"Fast enough\" isn't a target. Define your p95 latency and track it."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Latency SLOs defined, monitored, and streaming used where appropriate",
              "score": 10,
              "insight": "Measured latency with SLOs means you know immediately when something slows down."
            }
          ]
        }
      ]
    },
    {
      "id": "intelligence",
      "label": "Intelligence",
      "questions": [
        {
          "id": "memory-learning",
          "dimension": "Memory & Learning",
          "question": "Does the system retain or reuse past knowledge?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "Fully stateless; every interaction starts from zero",
              "score": 2,
              "insight": "Your system is stateless — you're missing compounding gains from past interactions."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some session-level memory, but nothing persists across sessions",
              "score": 6,
              "insight": "Session memory is a start. Long-term memory is where compounding really kicks in."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Persistent memory or feedback loops exist; the system improves from past interactions",
              "score": 10,
              "insight": "A system with memory compounds — each interaction makes the next one better."
            }
          ]
        },
        {
          "id": "compounding-value",
          "dimension": "Compounding Value",
          "question": "Will this make future systems faster or better to build?",
          "answers": [
            {
              "tier": "experimental",
              "label": "Experimental",
              "description": "Isolated implementation; nothing built here helps the next AI feature",
              "score": 2,
              "insight": "Isolated AI features don't compound. Each new feature starts from scratch."
            },
            {
              "tier": "developing",
              "label": "Developing",
              "description": "Some shared components or patterns, but not intentionally designed for reuse",
              "score": 6,
              "insight": "Accidental compounding is fragile. Make the shared layer explicit and documented."
            },
            {
              "tier": "production",
              "label": "Production-grade",
              "description": "Builds on shared infrastructure; produces artifacts that accelerate future work",
              "score": 10,
              "insight": "System-level thinking means every feature you ship makes the next one cheaper and faster."
            }
          ]
        }
      ]
    }
  ]
}
```

- [ ] **Step 3: Create questions helper**

Create `src/lib/questions.ts`:

```ts
import type { QuestionsData, FlatQuestion } from './types';
import rawData from '../data/questions.json';

const data = rawData as QuestionsData;

export const flatQuestions: FlatQuestion[] = data.phases.flatMap((phase) =>
  phase.questions.map((q) => ({
    ...q,
    phaseLabel: phase.label,
    phaseId: phase.id,
  }))
);

export const TOTAL_QUESTIONS = flatQuestions.length; // 10

// Phase question counts in order: [3, 3, 2, 2]
export const phases = data.phases.map((p) => ({
  id: p.id,
  label: p.label,
  count: p.questions.length,
}));
```

- [ ] **Step 4: Commit data layer**

```bash
git add src/lib/types.ts src/data/questions.json src/lib/questions.ts
git commit -m "feat: add types, questions data, and flat question helper"
```

---

## Task 3: Scoring Engine (TDD)

**Files:**
- Create: `__tests__/scoring.test.ts`
- Create: `src/lib/scoring.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/scoring.test.ts`:

```ts
import {
  computeTotal,
  classify,
  computePhaseScores,
  getTopGaps,
  computeScore,
} from '../src/lib/scoring';

// 10 answers, all same tier
const ALL_EXPERIMENTAL = Array(10).fill(2); // total: 20
const ALL_DEVELOPING   = Array(10).fill(6); // total: 60
const ALL_PRODUCTION   = Array(10).fill(10); // total: 100

// Mixed: Q0=10,Q1=6,Q2=2, Q3=10,Q4=6,Q5=2, Q6=10,Q7=6, Q8=10,Q9=2 → total: 64
const MIXED = [10, 6, 2, 10, 6, 2, 10, 6, 10, 2];

describe('computeTotal', () => {
  it('returns 20 for all-experimental answers', () => {
    expect(computeTotal(ALL_EXPERIMENTAL)).toBe(20);
  });

  it('returns 60 for all-developing answers', () => {
    expect(computeTotal(ALL_DEVELOPING)).toBe(60);
  });

  it('returns 100 for all-production answers', () => {
    expect(computeTotal(ALL_PRODUCTION)).toBe(100);
  });

  it('returns 64 for mixed answers', () => {
    expect(computeTotal(MIXED)).toBe(64);
  });
});

describe('classify', () => {
  it('returns Experimental Chaos for score 0', () => {
    expect(classify(0)).toEqual({ label: 'Experimental Chaos', emoji: '⚠️' });
  });

  it('returns Experimental Chaos for score 40 (boundary)', () => {
    expect(classify(40)).toEqual({ label: 'Experimental Chaos', emoji: '⚠️' });
  });

  it('returns Emerging Structure for score 41 (boundary)', () => {
    expect(classify(41)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Emerging Structure for score 60', () => {
    expect(classify(60)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Emerging Structure for score 70 (boundary)', () => {
    expect(classify(70)).toEqual({ label: 'Emerging Structure', emoji: '⚙️' });
  });

  it('returns Production Ready for score 71 (boundary)', () => {
    expect(classify(71)).toEqual({ label: 'Production Ready', emoji: '✅' });
  });

  it('returns Production Ready for score 90 (boundary)', () => {
    expect(classify(90)).toEqual({ label: 'Production Ready', emoji: '✅' });
  });

  it('returns System-Level AI for score 91 (boundary)', () => {
    expect(classify(91)).toEqual({ label: 'System-Level AI', emoji: '🚀' });
  });

  it('returns System-Level AI for score 100', () => {
    expect(classify(100)).toEqual({ label: 'System-Level AI', emoji: '🚀' });
  });
});

describe('computePhaseScores', () => {
  it('returns 4 phase scores', () => {
    expect(computePhaseScores(ALL_PRODUCTION)).toHaveLength(4);
  });

  it('returns 100% for all-production answers', () => {
    const scores = computePhaseScores(ALL_PRODUCTION);
    scores.forEach((s) => expect(s.percentage).toBe(100));
  });

  it('returns 20% for all-experimental answers (2 out of 10 max per question)', () => {
    const scores = computePhaseScores(ALL_EXPERIMENTAL);
    scores.forEach((s) => expect(s.percentage).toBe(20));
  });

  it('assigns correct phase labels in order', () => {
    const scores = computePhaseScores(ALL_PRODUCTION);
    expect(scores[0].label).toBe('Foundations');
    expect(scores[1].label).toBe('Operations');
    expect(scores[2].label).toBe('Scale');
    expect(scores[3].label).toBe('Intelligence');
  });

  it('computes mixed phase scores correctly', () => {
    // MIXED = [10,6,2, 10,6,2, 10,6, 10,2]
    // Foundations (Q0-2): 10+6+2=18, max=30 → 60%
    // Operations  (Q3-5): 10+6+2=18, max=30 → 60%
    // Scale       (Q6-7): 10+6=16,   max=20 → 80%
    // Intelligence(Q8-9): 10+2=12,   max=20 → 60%
    const scores = computePhaseScores(MIXED);
    expect(scores[0].percentage).toBe(60);
    expect(scores[1].percentage).toBe(60);
    expect(scores[2].percentage).toBe(80);
    expect(scores[3].percentage).toBe(60);
  });
});

describe('getTopGaps', () => {
  it('returns exactly 3 gaps', () => {
    expect(getTopGaps(ALL_DEVELOPING)).toHaveLength(3);
  });

  it('returns the 3 lowest-scoring dimensions', () => {
    // MIXED has 3 scores of 2: Q2 (Reusability), Q5 (Cost & Token Efficiency), Q9 (Compounding Value)
    const gaps = getTopGaps(MIXED);
    expect(gaps.every((g) => g.score === 2)).toBe(true);
  });

  it('includes the dimension name and insight for each gap', () => {
    const gaps = getTopGaps(ALL_EXPERIMENTAL);
    gaps.forEach((g) => {
      expect(g.dimension).toBeTruthy();
      expect(g.insight).toBeTruthy();
    });
  });
});

describe('computeScore', () => {
  it('returns a full ScoreResult', () => {
    const result = computeScore(ALL_DEVELOPING);
    expect(result.total).toBe(60);
    expect(result.classification.label).toBe('Emerging Structure');
    expect(result.phaseScores).toHaveLength(4);
    expect(result.topGaps).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run tests — confirm they all fail**

```bash
npx jest __tests__/scoring.test.ts --no-coverage
```

Expected: `FAIL` — `Cannot find module '../src/lib/scoring'`

- [ ] **Step 3: Implement scoring.ts**

Create `src/lib/scoring.ts`:

```ts
import type { QuestionsData, PhaseScore, Gap, Classification, ScoreResult } from './types';
import rawData from '../data/questions.json';

const data = rawData as QuestionsData;

// Flat list of all questions in phase order
const allQuestions = data.phases.flatMap((p) => p.questions);

// Phase boundaries: cumulative question counts
const phaseBoundaries = data.phases.reduce<number[]>((acc, p) => {
  const prev = acc[acc.length - 1] ?? 0;
  return [...acc, prev + p.questions.length];
}, []);

export function computeTotal(answers: number[]): number {
  return answers.reduce((sum, s) => sum + s, 0);
}

export function classify(total: number): Classification {
  if (total <= 40) return { label: 'Experimental Chaos', emoji: '⚠️' };
  if (total <= 70) return { label: 'Emerging Structure', emoji: '⚙️' };
  if (total <= 90) return { label: 'Production Ready', emoji: '✅' };
  return { label: 'System-Level AI', emoji: '🚀' };
}

export function computePhaseScores(answers: number[]): PhaseScore[] {
  let offset = 0;
  return data.phases.map((phase) => {
    const phaseAnswers = answers.slice(offset, offset + phase.questions.length);
    const score = phaseAnswers.reduce((sum, s) => sum + s, 0);
    const maxScore = phase.questions.length * 10;
    offset += phase.questions.length;
    return {
      phaseId: phase.id,
      label: phase.label,
      percentage: Math.round((score / maxScore) * 100),
    };
  });
}

export function getTopGaps(answers: number[]): Gap[] {
  const dimensionScores = allQuestions.map((q, i) => {
    const score = answers[i];
    const answerOption = q.answers.find((a) => a.score === score) ?? q.answers[0];
    return {
      dimension: q.dimension,
      score,
      insight: answerOption.insight,
    };
  });

  return [...dimensionScores].sort((a, b) => a.score - b.score).slice(0, 3);
}

export function computeScore(answers: number[]): ScoreResult {
  const total = computeTotal(answers);
  return {
    total,
    classification: classify(total),
    phaseScores: computePhaseScores(answers),
    topGaps: getTopGaps(answers),
  };
}
```

- [ ] **Step 4: Run tests — confirm they all pass**

```bash
npx jest __tests__/scoring.test.ts --no-coverage
```

Expected: `PASS  __tests__/scoring.test.ts` with all tests passing.

- [ ] **Step 5: Commit**

```bash
git add __tests__/scoring.test.ts src/lib/scoring.ts
git commit -m "feat: scoring engine with tests (computeTotal, classify, computePhaseScores, getTopGaps)"
```

---

## Task 4: Storage Layer (TDD)

**Files:**
- Create: `__tests__/storage.test.ts`
- Create: `src/lib/storage.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/storage.test.ts`:

```ts
import { saveProgress, loadProgress, clearProgress } from '../src/lib/storage';
import type { SavedProgress } from '../src/lib/types';

const sample: SavedProgress = {
  answers: [10, 6, 2],
  skillName: 'Payment Retry Engine',
  description: 'Retries failed payments automatically',
  currentQuestion: 3,
};

beforeEach(() => {
  localStorage.clear();
});

describe('saveProgress + loadProgress', () => {
  it('saves and retrieves progress', () => {
    saveProgress(sample);
    expect(loadProgress()).toEqual(sample);
  });

  it('returns null when nothing is saved', () => {
    expect(loadProgress()).toBeNull();
  });

  it('overwrites existing saved progress', () => {
    saveProgress(sample);
    const updated: SavedProgress = { ...sample, currentQuestion: 5, answers: [10, 6, 2, 10, 6] };
    saveProgress(updated);
    expect(loadProgress()).toEqual(updated);
  });
});

describe('clearProgress', () => {
  it('removes saved progress', () => {
    saveProgress(sample);
    clearProgress();
    expect(loadProgress()).toBeNull();
  });

  it('does not throw when nothing is saved', () => {
    expect(() => clearProgress()).not.toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

```bash
npx jest __tests__/storage.test.ts --no-coverage
```

Expected: `FAIL` — `Cannot find module '../src/lib/storage'`

- [ ] **Step 3: Implement storage.ts**

Create `src/lib/storage.ts`:

```ts
import type { SavedProgress } from './types';

const STORAGE_KEY = 'ai-skill-scorecard-progress';

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function loadProgress(): SavedProgress | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SavedProgress;
  } catch {
    return null;
  }
}

export function clearProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
```

- [ ] **Step 4: Run tests — confirm they pass**

```bash
npx jest __tests__/storage.test.ts --no-coverage
```

Expected: `PASS  __tests__/storage.test.ts`

- [ ] **Step 5: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: both test files pass.

- [ ] **Step 6: Commit**

```bash
git add __tests__/storage.test.ts src/lib/storage.ts
git commit -m "feat: localStorage persistence layer with tests"
```

---

## Task 5: Global Styles + Layout

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Replace globals.css**

Replace `src/app/globals.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #0f0f1a;
  --indigo: #6366f1;
  --purple: #a855f7;
  --pink: #ec4899;
  --amber: #f59e0b;
}

html,
body {
  background-color: var(--bg);
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
}

* {
  box-sizing: border-box;
}
```

- [ ] **Step 2: Replace layout.tsx**

Replace `src/app/layout.tsx` with:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Skill Scorecard',
  description: 'Rate the maturity of your AI feature in 3 minutes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: '#0f0f1a', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "feat: global styles and root layout"
```

---

## Task 6: LandingScreen Component

**Files:**
- Create: `src/components/LandingScreen.tsx`

- [ ] **Step 1: Create component**

Create `src/components/LandingScreen.tsx`:

```tsx
interface Props {
  onStart: () => void;
}

export default function LandingScreen({ onStart }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      {/* Badge */}
      <div
        style={{
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          display: 'inline-block',
          padding: '0.3rem 1.25rem',
          borderRadius: '999px',
          fontSize: '0.7rem',
          fontWeight: 800,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          marginBottom: '1.75rem',
        }}
      >
        AI Skill Scorecard
      </div>

      {/* Headline */}
      <h1
        style={{
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          fontWeight: 900,
          lineHeight: 1.1,
          marginBottom: '1.25rem',
          background: 'linear-gradient(135deg, #ffffff 40%, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          maxWidth: '600px',
        }}
      >
        Is your AI feature built to last?
      </h1>

      {/* Subheading */}
      <p
        style={{
          opacity: 0.6,
          maxWidth: '400px',
          marginBottom: '2.5rem',
          fontSize: '1rem',
          lineHeight: 1.6,
        }}
      >
        10 questions. 3 minutes. Find out if your AI implementation has what it takes to survive production.
      </p>

      {/* CTA */}
      <button
        onClick={onStart}
        style={{
          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
          color: 'white',
          border: 'none',
          padding: '0.9rem 2.75rem',
          borderRadius: '999px',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 0 40px rgba(99,102,241,0.4)',
          marginBottom: '2.5rem',
        }}
      >
        Rate My AI Skill →
      </button>

      {/* Trust signals */}
      <div style={{ display: 'flex', gap: '2rem', opacity: 0.4, fontSize: '0.82rem' }}>
        <span>⚡ 3 minutes</span>
        <span>🔒 No login</span>
        <span>📊 Instant results</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/LandingScreen.tsx
git commit -m "feat: LandingScreen component"
```

---

## Task 7: ContextScreen Component

**Files:**
- Create: `src/components/ContextScreen.tsx`

- [ ] **Step 1: Create component**

Create `src/components/ContextScreen.tsx`:

```tsx
import { useState } from 'react';

interface Props {
  onSubmit: (skillName: string, description: string) => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '10px',
  padding: '0.85rem 1.1rem',
  color: '#ffffff',
  fontSize: '0.95rem',
  outline: 'none',
};

export default function ContextScreen({ onSubmit }: Props) {
  const [skillName, setSkillName] = useState('');
  const [description, setDescription] = useState('');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div
          style={{
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.4,
            marginBottom: '0.75rem',
          }}
        >
          Optional context
        </div>

        <h2
          style={{
            fontSize: '1.6rem',
            fontWeight: 900,
            marginBottom: '0.6rem',
          }}
        >
          What are you rating?
        </h2>

        <p style={{ opacity: 0.5, marginBottom: '2rem', fontSize: '0.9rem' }}>
          Give your AI feature a name. This personalises your results and share card.
        </p>

        <div style={{ marginBottom: '1.25rem' }}>
          <label
            style={{ display: 'block', fontSize: '0.82rem', opacity: 0.6, marginBottom: '0.5rem' }}
          >
            Skill / Feature name
          </label>
          <input
            style={inputStyle}
            placeholder="e.g. Payment Retry Engine"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            maxLength={60}
          />
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label
            style={{ display: 'block', fontSize: '0.82rem', opacity: 0.6, marginBottom: '0.5rem' }}
          >
            One-line description (optional)
          </label>
          <input
            style={inputStyle}
            placeholder="e.g. Retries failed payments automatically"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={100}
          />
        </div>

        <button
          onClick={() => onSubmit(skillName.trim(), description.trim())}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            color: 'white',
            border: 'none',
            padding: '0.9rem',
            borderRadius: '10px',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            marginBottom: '1rem',
          }}
        >
          Start Assessment →
        </button>

        <button
          onClick={() => onSubmit('', '')}
          style={{
            width: '100%',
            background: 'transparent',
            color: 'rgba(255,255,255,0.35)',
            border: 'none',
            padding: '0.6rem',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Skip — rate anonymously
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ContextScreen.tsx
git commit -m "feat: ContextScreen component"
```

---

## Task 8: QuestionScreen Component

**Files:**
- Create: `src/components/QuestionScreen.tsx`

- [ ] **Step 1: Create component**

Create `src/components/QuestionScreen.tsx`:

```tsx
import { useState } from 'react';
import type { FlatQuestion, AnswerOption } from '@/lib/types';

interface Props {
  question: FlatQuestion;
  currentIndex: number;  // 0-based
  totalQuestions: number;
  onNext: (score: number) => void;
}

export default function QuestionScreen({ question, currentIndex, totalQuestions, onNext }: Props) {
  const [selected, setSelected] = useState<AnswerOption | null>(null);

  const progressPercent = (currentIndex / totalQuestions) * 100;

  function handleSelect(answer: AnswerOption) {
    setSelected(answer);
  }

  function handleNext() {
    if (!selected) return;
    const score = selected.score;
    setSelected(null); // reset for next question
    onNext(score);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '520px' }}>

        {/* Progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <div
            style={{
              flex: 1,
              height: '4px',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #6366f1, #a855f7)',
                borderRadius: '2px',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span style={{ fontSize: '0.78rem', opacity: 0.45, whiteSpace: 'nowrap' }}>
            {currentIndex + 1} of {totalQuestions}
          </span>
        </div>

        {/* Phase badge */}
        <div
          style={{
            display: 'inline-block',
            background: 'rgba(168,85,247,0.15)',
            border: '1px solid rgba(168,85,247,0.35)',
            color: '#a855f7',
            padding: '0.2rem 0.75rem',
            borderRadius: '999px',
            fontSize: '0.7rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '1rem',
          }}
        >
          {question.phaseLabel}
        </div>

        {/* Question */}
        <h2 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '0.5rem' }}>
          {question.dimension}
        </h2>
        <p style={{ opacity: 0.55, marginBottom: '1.75rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
          {question.question}
        </p>

        {/* Answer options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {question.answers.map((answer, i) => {
            const isSelected = selected?.tier === answer.tier;
            return (
              <button
                key={answer.tier}
                onClick={() => handleSelect(answer)}
                style={{
                  background: isSelected ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isSelected ? 'rgba(99,102,241,0.55)' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: '10px',
                  padding: '1rem 1.25rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  textAlign: 'left',
                  color: '#ffffff',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: isSelected ? '#6366f1' : 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>
                    {answer.label}
                  </div>
                  <div style={{ opacity: 0.5, fontSize: '0.8rem', lineHeight: 1.4 }}>
                    {answer.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Insight (shown after selection) */}
        {selected && (
          <div
            style={{
              background: 'rgba(99,102,241,0.1)',
              borderLeft: '3px solid #6366f1',
              padding: '0.75rem 1rem',
              borderRadius: '0 8px 8px 0',
              fontSize: '0.85rem',
              opacity: 0.85,
              marginBottom: '1.5rem',
              lineHeight: 1.5,
            }}
          >
            💡 {selected.insight}
          </div>
        )}

        {/* Next button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleNext}
            disabled={!selected}
            style={{
              background: selected
                ? 'linear-gradient(135deg, #6366f1, #a855f7)'
                : 'rgba(255,255,255,0.08)',
              color: 'white',
              border: 'none',
              padding: '0.75rem 2.25rem',
              borderRadius: '999px',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: selected ? 'pointer' : 'not-allowed',
              opacity: selected ? 1 : 0.4,
              transition: 'all 0.2s ease',
            }}
          >
            {currentIndex === totalQuestions - 1 ? 'See Results →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/QuestionScreen.tsx
git commit -m "feat: QuestionScreen with answer selection and insight reveal"
```

---

## Task 9: ResultsScreen Component

**Files:**
- Create: `src/components/ResultsScreen.tsx`

- [ ] **Step 1: Create component**

Create `src/components/ResultsScreen.tsx`:

```tsx
import type { ScoreResult } from '@/lib/types';

interface Props {
  result: ScoreResult;
  skillName: string;
  onShare: () => void;
  onRetake: () => void;
}

const GAP_COLORS: Record<number, string> = {
  2: 'rgba(239,68,68,0.1)',
  6: 'rgba(234,179,8,0.1)',
  10: 'rgba(34,197,94,0.1)',
};

const GAP_BORDER: Record<number, string> = {
  2: 'rgba(239,68,68,0.25)',
  6: 'rgba(234,179,8,0.25)',
  10: 'rgba(34,197,94,0.25)',
};

const GAP_EMOJI: Record<number, string> = {
  2: '🔴',
  6: '🟡',
  10: '🟢',
};

export default function ResultsScreen({ result, skillName, onShare, onRetake }: Props) {
  const { total, classification, phaseScores, topGaps } = result;

  const PHASE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '520px' }}>

        {/* Score hero */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '2rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {skillName && (
            <div style={{ fontSize: '0.78rem', opacity: 0.4, marginBottom: '0.5rem' }}>
              {skillName}
            </div>
          )}

          <div
            style={{
              fontSize: 'clamp(4rem, 12vw, 5.5rem)',
              fontWeight: 900,
              lineHeight: 1,
              background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.25rem',
            }}
          >
            {total}
          </div>

          <div style={{ opacity: 0.35, fontSize: '0.85rem', marginBottom: '1rem' }}>out of 100</div>

          <div
            style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.12)',
              padding: '0.4rem 1.25rem',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            {classification.emoji} {classification.label}
          </div>
        </div>

        {/* Phase breakdown */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.4,
              marginBottom: '1rem',
            }}
          >
            Score by phase
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {phaseScores.map((phase, i) => (
              <div key={phase.phaseId}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.83rem',
                    marginBottom: '0.35rem',
                  }}
                >
                  <span>{phase.label}</span>
                  <span style={{ opacity: 0.45 }}>{phase.percentage}%</span>
                </div>
                <div
                  style={{
                    height: '6px',
                    background: 'rgba(255,255,255,0.07)',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${phase.percentage}%`,
                      height: '100%',
                      background: PHASE_COLORS[i],
                      borderRadius: '3px',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top 3 gaps */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.4,
              marginBottom: '1rem',
            }}
          >
            Top gaps to fix
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {topGaps.map((gap) => (
              <div
                key={gap.dimension}
                style={{
                  background: GAP_COLORS[gap.score] ?? 'rgba(255,255,255,0.05)',
                  border: `1px solid ${GAP_BORDER[gap.score] ?? 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '8px',
                  padding: '0.85rem 1rem',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                  {GAP_EMOJI[gap.score]} {gap.dimension}
                </div>
                <div style={{ opacity: 0.6, fontSize: '0.8rem', lineHeight: 1.5 }}>
                  {gap.insight}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onShare}
            style={{
              flex: 1,
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              color: 'white',
              border: 'none',
              padding: '0.85rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Share Card →
          </button>
          <button
            onClick={onRetake}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '0.85rem',
              borderRadius: '10px',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retake
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ResultsScreen.tsx
git commit -m "feat: ResultsScreen with score, phase breakdown, and gap recommendations"
```

---

## Task 10: ShareCard Component

**Files:**
- Create: `src/components/ShareCard.tsx`

- [ ] **Step 1: Create component**

Create `src/components/ShareCard.tsx`:

```tsx
import type { ScoreResult } from '@/lib/types';

interface Props {
  result: ScoreResult;
  skillName: string;
  onBack: () => void;
}

const PHASE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'];

export default function ShareCard({ result, skillName, onBack }: Props) {
  const { total, classification, phaseScores } = result;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div style={{ width: '100%', maxWidth: '680px' }}>

        <div
          style={{
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.4,
            marginBottom: '1rem',
            textAlign: 'center',
          }}
        >
          Screenshot this card and share to LinkedIn
        </div>

        {/* The shareable card — fixed aspect ratio ~1200×630 */}
        <div
          id="share-card"
          style={{
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a0f2e 100%)',
            border: '1px solid rgba(168,85,247,0.25)',
            borderRadius: '16px',
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
            aspectRatio: '1200 / 630',
          }}
        >
          {/* Decorative glow */}
          <div
            style={{
              position: 'absolute',
              top: '-80px',
              right: '-80px',
              width: '240px',
              height: '240px',
              background: 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Left column: score */}
          <div style={{ textAlign: 'center', flexShrink: 0, minWidth: '130px' }}>
            <div
              style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.35, marginBottom: '0.25rem' }}
            >
              AI Skill Score
            </div>
            <div
              style={{
                fontSize: 'clamp(3rem, 8vw, 4.5rem)',
                fontWeight: 900,
                lineHeight: 1,
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '0.2rem',
              }}
            >
              {total}
            </div>
            <div style={{ fontSize: '0.68rem', opacity: 0.3, marginBottom: '0.75rem' }}>/ 100</div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.68rem',
                fontWeight: 700,
                display: 'inline-block',
              }}
            >
              {classification.emoji} {classification.label}
            </div>
          </div>

          {/* Vertical divider */}
          <div style={{ width: '1px', background: 'rgba(255,255,255,0.07)', alignSelf: 'stretch', flexShrink: 0 }} />

          {/* Right column: breakdown */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {skillName && (
              <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.4, marginBottom: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {skillName}
              </div>
            )}
            <div style={{ fontSize: 'clamp(0.85rem, 2vw, 1rem)', fontWeight: 800, marginBottom: '1.1rem', color: '#ffffff' }}>
              My AI Skill Scorecard
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {phaseScores.map((phase, i) => (
                <div key={phase.phaseId} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.76rem' }}>
                  <span style={{ width: '80px', opacity: 0.5, flexShrink: 0 }}>{phase.label}</span>
                  <div
                    style={{
                      flex: 1,
                      height: '4px',
                      background: 'rgba(255,255,255,0.07)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${phase.percentage}%`,
                        height: '100%',
                        background: PHASE_COLORS[i],
                        borderRadius: '2px',
                      }}
                    />
                  </div>
                  <span style={{ opacity: 0.4, width: '32px', textAlign: 'right', flexShrink: 0 }}>
                    {phase.percentage}%
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.65rem', opacity: 0.25 }}>
              aiskillscore.dev · Rate your AI skill in 3 minutes
            </div>
          </div>
        </div>

        {/* Back button */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              color: 'rgba(255,255,255,0.4)',
              border: 'none',
              fontSize: '0.85rem',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
            }}
          >
            ← Back to Results
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ShareCard.tsx
git commit -m "feat: ShareCard screenshot-ready component"
```

---

## Task 11: App Orchestration (page.tsx)

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Replace page.tsx with full orchestration**

Replace `src/app/page.tsx` with:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingScreen from '@/components/LandingScreen';
import ContextScreen from '@/components/ContextScreen';
import QuestionScreen from '@/components/QuestionScreen';
import ResultsScreen from '@/components/ResultsScreen';
import ShareCard from '@/components/ShareCard';
import { flatQuestions, TOTAL_QUESTIONS } from '@/lib/questions';
import { computeScore } from '@/lib/scoring';
import { saveProgress, loadProgress, clearProgress } from '@/lib/storage';
import type { ScoreResult } from '@/lib/types';

type Screen = 'landing' | 'context' | 'questions' | 'results' | 'share';

const slideVariants = {
  initial: { opacity: 0, x: 32 },
  animate: { opacity: 1, x: 0 },
  exit:    { opacity: 0, x: -32 },
};

const transition = { duration: 0.22, ease: 'easeInOut' };

export default function Home() {
  const [screen, setScreen]               = useState<Screen>('landing');
  const [skillName, setSkillName]         = useState('');
  const [description, setDescription]    = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers]             = useState<number[]>([]);
  const [result, setResult]               = useState<ScoreResult | null>(null);

  // Restore in-progress session on mount
  useEffect(() => {
    const saved = loadProgress();
    if (saved && saved.currentQuestion > 0 && saved.answers.length > 0) {
      setSkillName(saved.skillName);
      setDescription(saved.description);
      setAnswers(saved.answers);
      setCurrentQuestion(saved.currentQuestion);
      setScreen('questions');
    }
  }, []);

  // Persist progress whenever answers change
  useEffect(() => {
    if (answers.length > 0) {
      saveProgress({ answers, skillName, description, currentQuestion });
    }
  }, [answers, skillName, description, currentQuestion]);

  function handleStart() {
    setScreen('context');
  }

  function handleContextSubmit(name: string, desc: string) {
    setSkillName(name);
    setDescription(desc);
    setScreen('questions');
  }

  function handleAnswer(score: number) {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);

    if (currentQuestion === TOTAL_QUESTIONS - 1) {
      // All questions answered
      const computed = computeScore(newAnswers);
      setResult(computed);
      clearProgress();
      setScreen('results');
    } else {
      setCurrentQuestion((q) => q + 1);
    }
  }

  function handleShare() {
    setScreen('share');
  }

  function handleRetake() {
    setScreen('landing');
    setSkillName('');
    setDescription('');
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
    clearProgress();
  }

  return (
    <AnimatePresence mode="wait">
      {screen === 'landing' && (
        <motion.div key="landing" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <LandingScreen onStart={handleStart} />
        </motion.div>
      )}

      {screen === 'context' && (
        <motion.div key="context" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ContextScreen onSubmit={handleContextSubmit} />
        </motion.div>
      )}

      {screen === 'questions' && (
        <motion.div key={`question-${currentQuestion}`} variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <QuestionScreen
            question={flatQuestions[currentQuestion]}
            currentIndex={currentQuestion}
            totalQuestions={TOTAL_QUESTIONS}
            onNext={handleAnswer}
          />
        </motion.div>
      )}

      {screen === 'results' && result && (
        <motion.div key="results" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ResultsScreen
            result={result}
            skillName={skillName}
            onShare={handleShare}
            onRetake={handleRetake}
          />
        </motion.div>
      )}

      {screen === 'share' && result && (
        <motion.div key="share" variants={slideVariants} initial="initial" animate="animate" exit="exit" transition={transition}>
          <ShareCard result={result} skillName={skillName} onBack={() => setScreen('results')} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: app orchestration — wire screens with AnimatePresence and localStorage persistence"
```

---

## Task 12: Build Verification + Manual Test

**Files:** none — verification only

- [ ] **Step 1: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: `PASS  __tests__/scoring.test.ts` and `PASS  __tests__/storage.test.ts`. No failures.

- [ ] **Step 2: Run dev server**

```bash
npm run dev
```

Expected: `✓ Ready on http://localhost:3000`

- [ ] **Step 3: Manual flow test**

Open `http://localhost:3000` in a browser. Walk through:

1. Landing screen renders — CTA button visible
2. Click "Rate My AI Skill →" — transitions to Context screen
3. Enter a skill name, click "Start Assessment →" — transitions to Question 1
4. Answer all 10 questions — progress bar advances, phase badge changes, insights appear after each selection
5. After Q10, Results screen shows score, phase bars, and top 3 gaps
6. Click "Share Card →" — Share Card renders with the fixed-ratio card
7. Click "← Back to Results"
8. Click "Retake" — returns to Landing
9. Close and reopen the tab mid-quiz (after answering at least 1 question) — quiz resumes from where you left off

- [ ] **Step 4: Run static build**

```bash
npm run build
```

Expected: `Export successful`, output in `out/` directory. No build errors.

- [ ] **Step 5: Verify static export**

```bash
npx serve out
```

Expected: site loads correctly at `http://localhost:3000` (or the port shown). All 5 screens work without a server.

- [ ] **Step 6: Final commit**

```bash
git add .
git commit -m "feat: AI Skill Scorecard MVP — complete static build"
```

---

## Notes

- **Domain on share card:** Currently shows `aiskillscore.dev` as a placeholder. Update in `ShareCard.tsx` once domain is confirmed.
- **Jest setup key:** If `setupFilesAfterFramework` is rejected by your version of `next/jest`, try `setupFilesAfterEach` or check the generated config from `npx create-next-app` for the correct key name.
- **Recharts:** Not used in MVP — phase bars are CSS-only for bundle size and simplicity. Add Recharts if a radar chart is needed in a future iteration.
