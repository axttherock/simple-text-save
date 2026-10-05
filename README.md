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
   Profile, the decision journal, and saved Decision Contracts all live in the browser's
   localStorage only, and the user can delete them.
7. **Calm, "quiet paper" design.** Ivory surfaces, ink text, lavender brand accents, and pale-gray
   dividers. Result colors are reserved for meaning. No hype, dashboards, or neon gradients.

---

## 2. Tech stack and how to run it

- **Next.js 16 (App Router)** + **React 18** + **TypeScript (strict)**
- No UI framework, no component library — hand-written CSS in `app/globals.css` using CSS custom properties
- Fonts: Fraunces (headings), Work Sans (body), IBM Plex Mono (data/labels)
- Package manager in this sandbox: **bun** (npm also works)

```bash
bun install          # or npm install
bun run dev          # dev server (this sandbox serves it on http://localhost:8080)
bun run build:dev    # production build + full typecheck — run this before declaring work done
npm run test:ayi     # 35 isolated unit tests for the nine no-AI Ayi calculators
npm run test:ayi:a11y # axe + keyboard/result checks (requires Chrome and a running production build)
```

`tsconfig.json` must keep `"target": "es2020"`. Without it, iterating a `Set` (used in
`lib/sources/fred.ts`) fails the production typecheck.

### Environment

```
TAVILY_API_KEY=tvly-...      # optional
OPENAI_API_KEY=sk-...        # preferred provider for Meet Ayo
OPENAI_MODEL=gpt-6-astra     # optional model override
GROQ_API_KEY=gsk_...         # temporary free-tier fallback
GROQ_MODEL=openai/gpt-oss-20b
AYO_PROVIDER_ORDER=openai,groq # optional priority override; configured providers only
```

Copy `.env.local.example` → `.env.local`. **With no key the app runs in MOCK MODE**: clearly labeled
synthetic results so the whole UI and evidence pipeline can be exercised offline. Mock mode is not a
fallback that pretends to be real — the UI and the guide both say the data is sample data.

### Meet Ayo live acceptance test

After adding a private provider key and starting the app, run:

```bash
npm run test:ayo:live
# If the app uses another port:
AYO_TEST_BASE_URL=http://127.0.0.1:3001 npm run test:ayo:live
```

The five-scenario suite checks diagnostic questioning, visible calculations, USA/Europe live-source
grounding, resistance to prompt injection, and the boundary around regulated advice. It prints only
pass/fail diagnostics, not the advisory response text.

### Deployment note

The production site runs on Vercel because the project requires server-side Next.js API routes.
Connect the GitHub repository, keep `main` as the production branch, and configure
`TAVILY_API_KEY` plus either `OPENAI_API_KEY` or `GROQ_API_KEY` in Vercel for Production and Preview.
When both AI keys exist, the default order is OpenAI then Groq; `AYO_PROVIDER_ORDER` can change that
priority without a code change. Never expose any API key through a `NEXT_PUBLIC_` variable.

---

## 3. Directory map

```
app/
  layout.tsx              Root layout, fonts, global Disclaimer mount
  globals.css             Component styles and design-system aliases
  page.tsx                The whole user flow (onboarding → question → result → journal)
  privacy/page.tsx        Privacy page — lists exactly what is stored locally and how to delete it
  terms/page.tsx          Terms — "informational, not professional advice"
  api/analyze/route.ts    POST /api/analyze — evidence-backed one-decision analysis
  api/ayo/route.ts        POST /api/ayo — guarded conversational advisory endpoint
  api/ayi-analytics/      Allowlisted, input-free calculator funnel events
  api/decision-analytics/ Allowlisted, content-free Decision Contract lifecycle events
  meet-ayi/page.tsx       Ayi's nine-calculator landing page
  ayi/[calculator]/       Nine statically generated, no-network calculator pages
  ayo/                    Ayo's guided tools and local Decision Contract library
    decision-contracts/   Review saved contracts and record actual outcomes
  decisions/page.tsx      Unified local timeline and deterministic calibration view

components/
  Disclaimer.tsx          Always-visible "this is not professional advice" strip
  ToolIcon.tsx            Shared, non-stretching route icon renderer for Ayi and Ayo
  ayi/                    Phase 1 shared UI for the no-AI Ayi calculator suite
    types.ts              Numeric provenance: user / estimated / itemized
    CalculatorCard.tsx    Landing-grid calculator tile
    OwlReaction.tsx       Accessible happy / thinking / worried verdict
    NumberInput.tsx       NumberInput + PercentInput with estimate provenance
    UnsureButton.tsx      Applies a clearly labelled typical guess
    AddItemsList.tsx      Item-by-item entry with an itemized total
    PickerWithDefault.tsx Common picker with an editable suggested value
    calculators/          Nine live forms + shared result, provenance, and math disclosure UI
    AyiUsageAnalytics.tsx Anonymous calculator-stage and exit tracking
  Guide.tsx               "Ayo" the guide character (avatar + speech bubble)
  hero/
    SplashScreen.tsx      Session-only wings-open welcome with owl retreat, then page fade
    splash.css            Entrance, 900ms owl retreat, and final splash-fade styles
  ProfilePill.tsx         Small button showing the saved business profile
  ProfileModal.tsx        Optional business profile capture (industry, product, city, country)
  AnalysisResult.tsx      Renders the One-Decision Output + evidence claims + sources
  FeedbackRow.tsx         "Was this useful?" yes/no on each answer
  DecisionJournal.tsx     Local journal, 7-day follow-ups, outcome capture, learning summary

lib/
  ayi/                      Pure no-AI Ayi calculator engine
    types.ts                Provenance-aware inputs + shared result/mood/message envelope
    defaults.ts             Reviewable rates, lifespans, risk buffers, and bill suggestions
    validation.ts           Phase 2 input-sanity extension
    shouldIBuyThis.ts       Investment decision arithmetic
    canISafelyBorrow.ts     Payment safety + useful-life match
    safeTakeHome.ts         Cash commitments + tax reserve
    whoElseDoesThisAffect.ts Checklist reflection
    eggsInOneBasket.ts      Income-source concentration
    luckyDay.ts             Best-day versus normal-day comparison
    sellOrKeepPushing.ts    Expected proceeds + owner energy
    focusFinder.ts          Deterministic revenue-concentration sorting
    valuationEstimator.ts   Sourced Damodaran multiple calculation and private-company adjustment
    __tests__/              Good/bad/borderline plus invalid-input cases (35 total)
  types.ts                All shared types. Read this first.
  orchestrator.ts         Fans out to all data sources in parallel, merges Source[]
  evidence.ts             Turns raw text/sources into evidence-typed claims + overall confidence
  relevance.ts            Relevance + anti-fabrication gate
  decision.ts             Shapes an AnalysisResult into the One-Decision Output
  guide.ts                Single source of truth for everything Ayo says
  profile.ts              localStorage business profile
  journal.ts              localStorage decision journal + learning summary
  decision-contract.ts    Decision Contract schema + validated localStorage CRUD
  decision-calibration.ts Pure local assumption/condition/outcome calibration summaries
  decision-timeline.ts    Derived union of legacy journal + Decision Contract records
  decision-reminder.ts    Generic, content-free calendar reminder generation
  analytics/              Strict Decision Contract lifecycle event allowlist + client
  advisor/
    decision-contract.ts  Strict generation schema, runtime validation, and field playbook
  valuation/              Damodaran workbook parser, mappings, fallback data, Blob storage + refresh
  sources/
    tavily.ts             Web research (needs TAVILY_API_KEY)
    worldbank.ts          World Bank indicators (no key)
    fred.ts               FRED US macro series (optional key)
    restcountries.ts      Country reference data (no key)
    mock.ts               Mock-mode results, incl. a deliberate low-data result

public/images/owl-mascot.png
                          Shared Ayo/Ayi owl artwork supplied by the owner
public/images/owl-wings-open.png
                          Wings-open, no-scarf splash pose
public/images/icons/      Twelve 512×512 transparent route and reserved Pro badge assets
styles/theme.css          Global lavender + ivory + pale-gray palette
docs/ayo-consulting-playbook.md
                          Original internal advisory method distilled from the consulting library
app/meet-ayo/page.tsx     Typed Meet Ayo consulting room
app/api/ayo/route.ts      Live research + structured advisory synthesis
lib/advisor/validation.ts Runtime gate for every structured model response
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
`profile`, `mock`, `followup` — and the caller picks a context; it never writes its own copy.
`components/Guide.tsx` renders the avatar, the bubble, a compact variant for modals, and a
reduced-motion-aware thinking animation. Exactly one guide is visible per state. The former
Quiet Mode label and its local-storage state were removed.

Ayo's voice: calm, plain, never hype, never certain beyond the evidence, always nudging toward a
cheap test.

---

## 6. Local storage keys (the entire "backend")

| Key | Written by | Purpose |
| --- | --- | --- |
| `ayam_business_profile` | `lib/profile.ts` | Optional industry / product / city / country |
| `ayam_onboarding_skipped` | `lib/profile.ts` | User chose to skip onboarding |
| `ayam_decision_journal` | `lib/journal.ts` | Legacy decision journal, max 50 entries |
| `ayam_decision_contracts` | `lib/decision-contract.ts` | Reviewed Decision Contracts and user-recorded outcomes, max 50 records |

`app/privacy/page.tsx` must stay in sync with this table.

### The decision journal / learning loop

Each answer is recorded with the question, the recommendation, and the confidence. Seven days
later the app asks how it turned out ("I went ahead with it" / "I decided against it" /
"Still deciding", then the result), and the user can snooze ("Ask me later") or delete the whole
journal. `learningSummary()` stays **silent until three outcomes have been judged**, then reports
honestly how the advice has held up — including when it has held up badly.

### Valuation data refresh

The Valuation Estimator uses the 5 January 2026 US public-company EV/Sales and EV/EBITDA
workbooks from Aswath Damodaran / NYU Stern. AYAM's broader sectors map to named Damodaran
industries in `lib/valuation/config.ts`, blended by company count. The displayed range applies a
30% / 25% / 20% discount to the public-company multiple, reflecting the commonly cited 20–30%
private-company illiquidity convention; this remains a directional screen, not an appraisal.

`/api/cron/refresh-valuations` runs monthly through `vercel.json`. It downloads both workbooks,
parses their `Date updated`/`Date of Analysis` field, and writes to Vercel Blob only when the source
date is newer. `BLOB_READ_WRITE_TOKEN` and `CRON_SECRET` are server-only production variables.
Fetch, parse, or storage failures retain the checked-in last-known-good snapshot.

---

## 7. Build status

- **Phase 0** Foundation & feasibility — done
- **Phase 1** Real research loop: sources, evidence typing, relevance gate, one-decision output — done
- **Phase 2** Privacy & terms pages and local profile — done
- **Phase 3** "Quiet paper" design system across every screen — done
- **Phase 4** Ayo the guide character — done
- **Phase 5** Decision journal, feedback, 7-day follow-ups, learning summary — done
- **Ayi Phase 1** Shared calculator components and design-system integration — done
- **Ayi Phase 2** Seven pure calculator functions, centralized defaults, and unit tests — done
- **Ayi Phase 3** Landing page, seven live calculator routes, and visible provenance — done
- **Ayi Phase 4** CSS owl expressions and collapsed plain-math explanations — done
- **Ayi Phase 5** Deployment, privacy-safe analytics, conversion CTA, validation, accessibility — complete
- **Ayi expansion** Focus Finder and Valuation Estimator added as deterministic tools — complete
- **Ayo guided tools** Strategy Kernel Builder and Decision Pressure-Test — complete
- **Decision Assurance Phase A** Sourced valuation refresh, Ayo resilience, contract schema/store — complete
- **Decision Assurance Phase B** Reviewed contract generation and local outcome follow-up — deployed and verified
- **Decision Assurance Phase C** Due-date review loop, expected-versus-actual learning, and local pattern summary — deployed and verified
- **Decision Assurance Phase D** Provider failover hardening, local calibration, unified timeline, generic reminders, and privacy-safe lifecycle measurement — deployed and verified
- **Custom tool icon pass** Route-matched Ayi/Ayo card and header icons, plus a reserved Pro badge asset — deployed and verified

See `PROGRESS_LOG.md` for detail and for the current phase pointer.

### Ayi usage measurement

Vercel Web Analytics records anonymous aggregate page views, so each calculator's unique route shows
which tools are opened. A first-party `/api/ayi-analytics` endpoint records only an allowlisted event
name and calculator slug for started/completed/explanation/CTA/exit stages. It rejects extra fields and
never receives calculator values, checklist answers, names, email addresses, or browser identifiers.
On the Hobby plan these interaction events are inspected through Vercel runtime logs; Vercel's custom
Web Analytics Events dashboard requires a paid plan.

### Sensible next steps

- More data sources: trade/customs data, local price indices, company registries
- Stronger evidence classification (currently keyword/heuristic driven in `evidence.ts`)
- Export an answer as a one-page PDF/print sheet
- Optional accounts + sync — only if the privacy promise is renegotiated with the owner first

### Decision Contracts

After a meaningful Meet Ayo answer or a completed Decision Pressure-Test, the user can explicitly
ask Ayo to create a Decision Contract. The completed session context is then sent to the configured
AI provider once more under a strict schema. The user sees and can edit every field before anything
is saved. Strategy Kernel Builder is intentionally not an entry point because the agreed Phase B
boundary covers Ayo conversations and the Pressure-Test.

The saved record lives only under `ayam_decision_contracts` in the current browser. The
`/ayo/decision-contracts` page displays the recommendation, evidence status, reversal threshold,
downside/base/upside scenarios, reversibility, smallest safe experiment, stop condition, review date,
and expected outcome. Phase C prioritizes overdue and upcoming reviews, compares expected with actual
outcomes, records changed conditions and reusable lessons, and surfaces repeated evidence-gap themes
using a disclosed local keyword heuristic. Users can print or save the record as a PDF through the
browser. The server logs provider, model, and duration for generation, but never logs the contract,
review, lesson, or session text.

Phase D adds explicit held / failed / unclear checks for each recorded assumption, explicit reversal-
threshold and stop-condition results, and user-selected lesson themes. `/decisions` derives a unified
timeline from the existing journal and Decision Contracts without merging or rewriting either store.
Its calibration view compares outcomes across all three reversibility bands and summarizes review
timing, failed assumptions, threshold results, and repeated user-selected themes. All calculations stay
in the browser and make no AI request. Calendar downloads contain a generic review title and `/decisions`
link but no decision text; a calendar provider may sync the file after the user imports it.

The first-party `/api/decision-analytics` endpoint accepts only one allowlisted lifecycle event name.
It rejects extra fields and never receives contract IDs, dates, decision content, outcomes, profile
data, or calibration values. These operational events show whether the review loop is used without
turning private decision records into analytics data.

The older homepage decision journal remains separate because it records the legacy evidence-analysis
flow with its own confidence metadata. Ayo and Pressure-Test contracts now store explicit source
provenance instead of fabricating a journal entry or confidence level. Existing Phase B records are
migrated in memory with `legacy` provenance and empty Phase C review fields; no local data is discarded.

## Meet Ayo - typed advisory room

`/meet-ayo` is a typed conversational business-advice experience for founders and small-business owners,
with an initial focus on the USA and Europe. The consulting library has been distilled into original
behavioral guidance in `docs/ayo-consulting-playbook.md` and `lib/advisor/playbook.ts`; book text is
not shipped to the browser or copied into answers. There is no voice-input or generated-voice feature.

Strategy Kernel Builder (`/ayo/strategy-kernel`) and Decision Pressure-Test
(`/ayo/decision-pressure-test`) live under Ayo because both send their guided answers to the configured
AI model. They deliberately skip live web research, but use the same validated `/api/ayo` response path.
They must not be presented as Ayi tools: all nine Ayi calculators remain deterministic and make no AI calls.

For each turn, the server researches the latest user question with the existing source orchestrator,
then sends the recent conversation, profile context, and research packet to the configured Responses API.
The response is schema-constrained so the UI can safely render advice, assumptions, labelled numbers,
an optional bar chart, confidence, and current public sources. OpenAI responses use `store: false`;
Groq does not support that request field, so its account-level Data Controls govern retention.

Meet Ayo defaults to `OPENAI_API_KEY` and then `GROQ_API_KEY` with `openai/gpt-oss-20b`;
`AYO_PROVIDER_ORDER` can change that priority. The route advances to another configured
provider on timeouts, network failures, rate limits, upstream/server failures, unavailable credentials
or models, empty payloads, malformed JSON, and schema-invalid output. It does not cascade ordinary
client-validation failures. OpenAI uses strict constrained output; Groq uses schema-guided output
followed by the same strict runtime validator. The fallback is intended for early testing under Groq's free-tier limits; obtain
the key only from the owner's Groq account and enable Zero Data Retention in Groq Data Controls when
appropriate. If `TAVILY_API_KEY` is absent, Ayo can still converse, but must not pretend to have current
external evidence. Never expose a provider key through a `NEXT_PUBLIC_` variable.

The advisory endpoint rejects bodies over 64 KB, permits ten requests per connection in a rolling
ten-minute window, bounds Tavily at eight seconds and the model call at thirty seconds, and logs only
operational counts (duration, source count, and token usage)—never conversation text. The built-in
rate limit is deliberately a best-effort per-instance layer. Before high-traffic launch, replace or
augment it with a shared Vercel-compatible rate-limit store so limits apply consistently across all
serverless instances. Model output is also checked again at runtime before it reaches the UI; invalid
enums, unknown fields, malformed number cards, negative chart values, and oversized fields are rejected.

### Conventions to keep

- Brand colors live in `styles/theme.css`; component aliases, shadows, and radii live in
  `app/globals.css`. Do not add hardcoded brand colors in components.
- `"use client"` only where interactivity or localStorage is needed.
- Run `bun run build:dev` before claiming completion; it typechecks the whole project.
- Update `PROGRESS_LOG.md` and this README when behaviour changes.
