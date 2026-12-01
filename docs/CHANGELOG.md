# Changelog

## Typography — 1 December 2026 (owner-approved diff)
- Two-family system: Source Serif 4 (headlines, 500–600) and Inter (body, navigation, buttons, UI, labels).
- Labels, dates and categories: Inter uppercase, 0.06em tracking (was IBM Plex Mono at 0.12–0.24em).
- Logo, colours, images and layout unchanged; the wordmark keeps its original lettering.
- Files: `src/routes/__root.tsx` (font links), `src/styles.css` (font variables, locale stacks, one typography block, hyphen face).

## Release 2 — 1 December 2026 (same branch, not deployed)

### Owner requests
- **Typography depth:** more line spacing, less tracking on headlines, clearer kicker → headline → lead → body steps (one reversible block in `src/styles.css`). Same fonts and colours.
- **Homepage reordered** per master plan §7: hero ("Make your next business decision *count.*"), research, Decision Navigator, capabilities, industries, tools, how it works, sample analyses, independence, pricing, founder, FAQ, consultation. Moved, not deleted: sample report → `/methodology`, market use cases → `/industries`, "Who checks what" → `/about`.
- **20 languages:** 134 new homepage, navigation and Navigator strings added to all 19 translation files (es-419 mirrors es; zh-Hant converted from zh with Taiwan phrasing; pt adapted from pt-BR).
- **Contact email** changed to ayam.analytics@gmail.com everywhere, including the FormSubmit inbox (needs one-time activation after deploy).
- **Two client engagements published** with names removed and the client's own figures withheld.
- **Acquisition analysis** capability published (owner confirmed).
- **Removed** unused `src/components/ayam/home.tsx`.
- **No newsletter** (owner decision).

### Release 2 features
- **Decision Navigator** on the home page: four questions, deterministic rules (`src/lib/navigator.ts`), optional consent-based hand-off to the consultation form.
- **Decision Lab:** hiring feasibility, cash runway, pricing impact and expansion feasibility calculators (`src/lib/calculators.ts`, 9 unit tests), base and downside cases, formulas, assumptions, limitations, print view. `/decision-lab/break-even` redirects to `/break-even`.
- **Research library** at `/insights` (5 articles in the journal template, plus guides and analyses, filters, paging) and article pages with exhibits, methodology, sources and Article structured data.
- **Site search** at `/search`, in the browser, over every content file.
- Header links collapse into the menu below 1280 px so long translations never collide.

## Release 1 — 1 December 2026 (branch `release-1/consulting-platform`, not deployed)

### Removed
- Dark theme, device-following dark mode and the animated theme toggle (curtains, sun and moon). The site is always white.

### Added
- **Our Work** (`/our-work`): 10 anonymized independent analyses and 1 illustrative example, each conclusion-first with labeled evidence, gates, reversal thresholds and tests. Two analyses built on businesses' own figures are held as drafts.
- Interactive enrollment-hours model on the insurance-agency analysis, with tested calculation functions.
- **Capabilities** (`/capabilities`, 7 pages; acquisition analysis held).
- **Industries** (`/industries`, 8 pages).
- **Methodology** (`/methodology`) and **About** (`/about`) with founder profile.
- **Decision Lab** index (`/decision-lab`) listing working tools only.
- Breadcrumbs with BreadcrumbList structured data; Person structured data on About.
- Navigation and footer links to the new sections; links from the home page "Proof" and "About" sections.
- 32 new URLs in `public/sitemap.xml`.
- Planning documents in `docs/`.

### Unchanged
- Logo, watermark, colours, fonts, spacing, all existing pages and copy, pricing, region picker, translations, consultation form and enquiry inbox.
