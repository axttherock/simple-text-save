# Website audit — 1 December 2026

Branch audited: `main` at `5fff181`. Work happens on `release-1/consulting-platform`.

## Stack and deployment
- TanStack Start (React 19, TanStack Router file routes), Vite 8 + Nitro, Tailwind v4 plus a hand-written design system in `src/styles.css`.
- Deployed to Vercel (`vercel.json`: production install omits dev dependencies).
- Repository originally generated in a Grok "App Builder" sandbox (`AGENTS.md`); `public/__grok/`, `server/` and `scripts/grok-pwa-*` are platform files and must not be removed.
- Remote: `github.com/axttherock/simple-text-save`. GitHub CLI login on this Mac has expired.

## Routes (before Release 1)
`/` (single-page home), `/break-even`, `/checklist`, `/decisions`, `/decisions/$slug` (6 guides), `/first-look`, `/for-accountants`, `/privacy`, `/terms`, `/thank-you`, API: `/api/first-look`, `/api/geo`, `/api/lang`.

## Production-critical functionality (preserved)
- Consultation form → `/api/first-look` → `LEADS_WEBHOOK_URL`, plus mailto fallback; `/thank-you` conversion.
- Country/region picker with per-country pricing (`src/lib/country-pricing.ts`) and the complimentary-offer terms (`src/lib/offer.ts`).
- 20-language DOM translation (`src/lib/i18n/`): untranslated strings fall back to English.
- Break-even calculator (`src/lib/break-even.ts`), decision guides, checklist, sample Decision Report and Plan PDFs.
- Brand: inline SVG logo (`as-mark.tsx`), background watermark (`watermark.tsx`, `wreath.ts`), Fraunces / IBM Plex.
- Search Console and Bing verification tags; Vercel Analytics; optional GTM/Ads via `VITE_GTM_ID`, `VITE_ADS_ID`, `VITE_ADS_LABEL`.

## Baseline results (before any change)
| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run lint` | 3 errors, 4 warnings (pre-existing: `client.server.ts` empty block, `i18n/runtime.ts` unused expression, `api/first-look.ts` control-character regex) |
| `npm test` | Cannot run on this Mac: needs Node ≥ 22.6 (`--experimental-strip-types`; glob in `node --test`). Local Node is 20.20. |
| `vite build` | Pass (run through `scripts/with-app-env.mjs`; the `build` script also runs `db:migrate`, which needs `DATABASE_URL`) |

## Findings
- The dark theme and the animated "curtain" toggle added complexity (≈150 lines of CSS, a pre-paint script) — removed in Release 1 at the owner's request.
- `src/components/ayam/home.tsx` (655 lines) appears unused by any route: candidate for removal after owner confirmation.
- `public/sitemap.xml` is static: new pages must be added to it by hand (done for Release 1).
- Lint errors above are pre-existing and untouched.
- Header has room for only a few links; secondary links hide at narrower widths (`ob-nav-hide-md`, `ob-nav-hide-sm`).

## Found during Release 2
- Several older machine translations read poorly (e.g. the Japanese hero paragraph renders "go, wait or stop" as "move, standby or stop"; some German strings are lower-cased mid-sentence). The new Release 2 strings were written separately.
- Page-transition promises are not caught (console noise when a page loads hidden).
