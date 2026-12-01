# Implementation plan

Constraint from the owner: **no paid services now** (no AI API, no paid newsletter, data or hosting tiers), no change to the logo, colours or fonts, light theme only.

## Release 1 — this branch (`release-1/consulting-platform`)
| Item | Status | Files |
|---|---|---|
| Remove dark theme and theme toggle | Done | `src/styles.css`, `src/routes/__root.tsx`, `src/components/subpage-nav.tsx`, `src/components/assurance/page.tsx`, deleted `src/components/theme-switch.tsx` |
| Our Work (anonymized analyses, three kinds) | Done | `src/lib/our-work.ts`, `src/routes/our-work/*` |
| Interactive enrollment-hours model + tests | Done | `src/lib/enrollment-model.ts`, `src/lib/enrollment-model.test.ts`, `src/components/enrollment-model.tsx` |
| Capabilities (7 published, 1 held) | Done | `src/lib/capabilities.ts`, `src/routes/capabilities/*` |
| Industries (8) | Done | `src/lib/industries.ts`, `src/routes/industries/*` |
| Methodology, About (founder profile) | Done | `src/routes/methodology.tsx`, `src/routes/about.tsx` |
| Decision Lab index (working tools only) | Done | `src/routes/decision-lab/index.tsx` |
| Navigation, footer, sitemap, breadcrumbs + structured data | Done | `subpage-nav.tsx`, `assurance/page.tsx`, `public/sitemap.xml`, `src/components/consulting-ui.tsx` |
| Homepage re-ordering per master plan §7 | Done in Release 2 | `src/components/assurance/page.tsx`, 19 dictionaries |
| Desktop mega menus | Deferred to Release 2 | Plain links shipped; mega menu needs design approval |

Acceptance criteria met: no broken links, no placeholder buttons, no fabricated results, drafts unpublished, build and typecheck pass, no new lint errors, light theme on every page.

## Release 2 — done (see CHANGELOG)
Navigator, four calculators, research library, site search, homepage reorder and homepage translations are built.

Still open from Release 2:
- Desktop mega menus for Capabilities and Industries (plain links ship today).
- Translations of the sub-pages (Our Work, capabilities, industries, research, calculators): about 1,500 strings per language; they show in English meanwhile.
- `/research` URLs from the master plan: the library lives at `/insights`; add redirects if wanted.
- Second-release calculators (working capital, acquisition, debt service, customer concentration, investment payback, stress test).

## Release 3 — needs owner decisions or accounts
- **Ask AYAM** (AI assistant): requires a paid model API → not built. A non-functional chatbot must not ship.
- **Newsletter**: not planned (owner decision, 1 Dec 2026).
- **Business Intelligence Center**: FRED, Census and BLS APIs are free but need API keys and caching → owner to register keys.

## Release 4 — client portal
Not started. Requires auth, private storage, audit logs and security testing before any confidential document is accepted.

## Risks
- Homepage copy changes break existing translations (new text shows in English in other languages).
- Publishing anonymized briefs: confirm none breaches a confidentiality promise made to the business concerned.
- Changing the enquiry inbox address changes where leads arrive (not done; awaiting confirmation).
