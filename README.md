# AYAM — Global Business Brain

**Ayam is an evidence-driven business decision assistant for small and medium businesses.**
You ask one plain-English business question. It researches public data, labels every claim by
what kind of evidence it is, gives you **one** clear recommendation, and tells you honestly when
the data simply isn't there.

This README is the primary handoff document. It is written so that another AI agent (or a new
developer) can read only this file plus `PROGRESS_LOG.md` and continue building without guessing.

---

## 1. Vision and non-negotiable principles

Ayam exists because small business owners get either (a) generic AI text that sounds confident and
is partly invented, or (b) consultant reports they can't afford. Ayam's promise is the opposite:

1. **Never fabricate.** If the data doesn't exist, say so and suggest a cheap way to test the idea.
2. **Every material statement is evidence-typed.** The user always knows whether something is a
   measured fact, a derived metric, a model estimate, an inference, a hypothesis, or someone's opinion.
3. **One decision, not a wall of analysis.** Output is always: the recommendation → why it matters →
   what could go wrong → (if data is thin) a cheap test → plain-language confidence.
4. **No fake precision.** Confidence is HIGH / MODERATE / LOW / INSUFFICIENT. Never invented percentages.
5. **Plain language.** No consulting jargon. A shop owner must be able to act on the answer.
6. **Privacy by default.** There is no account, no database, no server-side storage of user data.
   Profile, usage count, guide preference, and the decision journal all live in the browser's
   localStorage only, and the user can delete them.
7. **Calm, "quiet paper" design.** Warm off-white surfaces, ink text, sage for trust signals, clay for
   risk signals. No hype, no dashboards, no neon gradients.

---

## 2. Tech stack and how to run it

- **Next.js 14 (App Router)** + **React 18** + **TypeScript (strict)**
- No UI framework, no component library — hand-written CSS in `app/globals.css` using CSS custom properties
- Fonts: Fraunces (headings), Work Sans (body), IBM Plex Mono (data/labels)
- Package manager in this sandbox: **bun** (npm also works)

```bash
bun install          # or npm install
bun run dev          # dev server (this sandbox serves it on http://localhost:8080)
bun run build:dev    # production build + full typecheck — run this before declaring work done
```

`tsconfig.json` must keep `"target": "es2020"`. Without it, iterating a `Set` (used in
`lib/sources/fred.ts`) fails the production typecheck.

### Environment

```
TAVILY_API_KEY=tvly-...      # optional
```

Copy `.env.local.example` → `.env.local`. **With no key the app runs in MOCK MODE**: clearly labeled
synthetic results so the whole UI and evidence pipeline can be exercised offline. Mock mode is not a
fallback that pretends to be real — the UI and the guide both say the data is sample data.

### Deployment note

This project is intentionally a Next.js app with a server-side API route. The Lovable publish
pipeline expects a static `dist/` folder, so **publishing is deliberately out of scope** — the
owner has chosen to keep the server-side analysis step and run the project locally / on a
Node-capable host. A failing "no dist/ directory" check is expected and is not a code bug. If
publishing is ever wanted, the analysis pipeline must either move into the browser (exposing keys)
or be hosted somewhere that runs Node/edge functions.

---

## 3. Directory map

```
app/
  layout.tsx              Root layout, fonts, global Disclaimer mount
  globals.css             The entire design system + every component's styles
  page.tsx                The whole user flow (onboarding → question → result → journal)
  privacy/page.tsx        Privacy page — lists exactly what is stored locally and how to delete it
  terms/page.tsx          Terms — "informational, not professional advice"
  api/analyze/route.ts    POST /api/analyze — the only server endpoint

components/
  Disclaimer.tsx          Always-visible "this is not professional advice" strip
  Guide.tsx               "Ayo" the guide character (avatar + speech bubble + quiet mode)
  ProfilePill.tsx         Small button showing the saved business profile
  ProfileModal.tsx        Optional business profile capture (industry, product, city, country)
  AnalysisResult.tsx      Renders the One-Decision Output + evidence claims + sources
  FeedbackRow.tsx         "Was this useful?" yes/no on each answer
  DecisionJournal.tsx     Local journal, 7-day follow-ups, outcome capture, learning summary
  PaywallModal.tsx        Free-tier limit dialog (scaffolding only — no payments wired)

lib/
  types.ts                All shared types. Read this first.
  orchestrator.ts         Fans out to all data sources in parallel, merges Source[]
  evidence.ts             Turns raw text/sources into evidence-typed claims + overall confidence
  relevance.ts            Relevance + anti-fabrication gate
  decision.ts             Shapes an AnalysisResult into the One-Decision Output
  guide.ts                Single source of truth for everything Ayo says
  profile.ts              localStorage business profile
  usage.ts                localStorage free-tier counter (3 questions)
  journal.ts              localStorage decision journal + learning summary
  sources/
    tavily.ts             Web research (needs TAVILY_API_KEY)
    worldbank.ts          World Bank indicators (no key)
    fred.ts               FRED US macro series (optional key)
    restcountries.ts      Country reference data (no key)
    mock.ts               Mock-mode results, incl. a deliberate low-data result

public/guide.png          Ayo, the paper-cut owl mascot
globals.d.ts              `declare module "*.css"` so standalone typechecks pass
PROGRESS_LOG.md           Phase-by-phase build log — update it whenever you ship
```

---

## 4. How the analysis works (the important part)

### Request flow

```
app/page.tsx
  └─ POST /api/analyze  { question, profile? }
       ├─ 1. Validate the question (length / emptiness)
       ├─ 2. Short-circuit obviously unanswerable questions
       │       (regex for "fictional", "fake", "invented", "made-up", "imaginary"…)
       │       → returns a low-data result, never an invented number
       ├─ 3. If no TAVILY_API_KEY → lib/sources/mock.ts (labeled mock mode)
       ├─ 4. lib/orchestrator.ts
       │       enriches the question with profile context ("… in the bakery industry, based in Pune")
       │       then Promise.allSettled over Tavily + World Bank + FRED + REST Countries.
       │       Any source that fails or times out is simply absent — one failure never fails the request.
       ├─ 5. lib/evidence.ts → buildEvidenceClaims(): each statement gets an EvidenceType,
       │       its own Source[] (url, org, publication date, retrieval timestamp, access status),
       │       and a per-claim confidence. overallConfidence() aggregates to HIGH/MODERATE/LOW/INSUFFICIENT.
       ├─ 6. lib/relevance.ts → assessRelevance(): if the retrieved evidence doesn't actually
       │       answer the question, the result is downgraded to a low-data result instead of
       │       being stretched to fit. This is the anti-fabrication gate.
       └─ 7. lib/decision.ts → formatDecision(): produces DecisionOutput
               { primaryRecommendation, whyItMatters, whatCouldGoWrong,
                 cheapTestSuggestion?, confidencePlain, fullResult }
```

`confidencePlain` is always phrased like `"Moderate confidence — based on 6 public sources"`.
`cheapTestSuggestion` is only present when data is thin; that is by design (principle 1).

### Key invariants for anyone extending this

- A new data source goes in `lib/sources/` and returns `Source[]` with a real
  `retrievalTimestamp` and an honest `accessStatus`. Add it to the `Promise.allSettled` in
  `orchestrator.ts`. Never let it throw upward.
- Never let a source's marketing copy become an `OBSERVED_FACT`. Classification happens in
  `evidence.ts` — extend the classifier there, not at the call site.
- Never add a numeric confidence score.
- Never move user data off the device without an explicit product decision and a privacy-page update.

---

## 5. The guide character ("Ayo")

`lib/guide.ts` is the only place guide copy lives. It exposes contexts —
`welcome`, `returning`, `thinking`, `confidence:high|moderate|low`, `insufficient`, `error`,
`limit`, `profile`, `mock`, `followup` — and the caller picks a context; it never writes its own copy.
`components/Guide.tsx` renders the avatar, the bubble, a compact variant for modals, a
reduced-motion-aware thinking animation, and a "Quiet mode" toggle persisted under
`ayam_guide_hidden`. Exactly one guide is visible per state.

Ayo's voice: calm, plain, never hype, never certain beyond the evidence, always nudging toward a
cheap test.

---

## 6. Local storage keys (the entire "backend")

| Key | Written by | Purpose |
| --- | --- | --- |
| `ayam_business_profile` | `lib/profile.ts` | Optional industry / product / city / country |
| `ayam_onboarding_skipped` | `lib/profile.ts` | User chose to skip onboarding |
| `ayam_queries_used` | `lib/usage.ts` | Free-tier counter, limit = 3 |
| `ayam_guide_hidden` | `lib/guide.ts` | Quiet mode |
| `ayam_journal` | `lib/journal.ts` | Decision journal, max 50 entries |

`app/privacy/page.tsx` must stay in sync with this table.

### The decision journal / learning loop

Each answer is recorded with the question, the recommendation, and the confidence. Seven days
later the app asks how it turned out ("I went ahead with it" / "I decided against it" /
"Still deciding", then the result), and the user can snooze ("Ask me later") or delete the whole
journal. `learningSummary()` stays **silent until three outcomes have been judged**, then reports
honestly how the advice has held up — including when it has held up badly.

---

## 7. Build status

- **Phase 0** Foundation & feasibility — done
- **Phase 1** Real research loop: sources, evidence typing, relevance gate, one-decision output — done
- **Phase 2** Privacy & terms pages, local profile, free-tier limit, paywall scaffolding — done
- **Phase 3** "Quiet paper" design system across every screen — done
- **Phase 4** Ayo the guide character — done
- **Phase 5** Decision journal, feedback, 7-day follow-ups, learning summary — done

See `PROGRESS_LOG.md` for detail and for the current phase pointer.

### Sensible next steps (no phase spec exists yet)

- Real payments behind `PaywallModal` (currently scaffolding only)
- More data sources: trade/customs data, local price indices, company registries
- Stronger evidence classification (currently keyword/heuristic driven in `evidence.ts`)
- Export an answer as a one-page PDF/print sheet
- Optional accounts + sync — only if the privacy promise is renegotiated with the owner first

### Conventions to keep

- Every colour, shadow, and radius is a CSS variable in `app/globals.css`. No hardcoded hex in components.
- `"use client"` only where interactivity or localStorage is needed.
- Run `bun run build:dev` before claiming completion; it typechecks the whole project.
- Update `PROGRESS_LOG.md` and this README when behaviour changes.
