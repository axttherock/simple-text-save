# Design system (existing — do not redesign)

Source of truth: `src/styles.css`. Release 1 added **no new colours, fonts or radii**; only six utility lines at the end of the file, built from existing tokens.

## Brand assets (never modify)
- Logo: `src/components/assurance/as-mark.tsx` (inline SVG "AS" monogram with laurel wreath).
- Background watermark: `src/components/assurance/watermark.tsx`, `src/components/assurance/wreath.ts`.
- Files: `public/brand/as-monogram.svg`, `public/favicon.svg`, `public/ayam-logo.png`, `public/og.jpg`.

## Theme
Light only (white). There is no dark theme and no theme toggle.

| Token | Value | Use |
|---|---|---|
| `--color-paper` | `#faf9f6` | Page background |
| `--color-panel` | `#ffffff` | Panels, cards (`.ob-glass`) |
| `--color-ink` | `#262b33` | Charcoal text |
| `--color-muted` | `#4a515c` | Secondary text |
| `--color-line` | `#dcdad3` | Rules and borders |
| `--color-heading` | `#14233b` | Deep navy headings |
| `--color-accent` | `#1c3354` | Navy links, buttons, kickers |
| `--color-alert` | `#7c2b30` | Only form errors, STOP and negative chart bars |
| `--logo-*` | original maroon and gold | Logo only; not tied to the palette |
| `--color-brass-dark` | `#7a5a2e` | Estimate label, WAIT |
| `--color-green` | `#2f5233` | Verified label, GO |

## Typography (superseded by Release 3 below)
- Headlines: **Source Serif 4**, 600 for h1/h2, 500 for h3 and titles; italic 500 for emphasis (e.g. "*count.*").
- Body, navigation, buttons, UI: **Inter**, 400 body / 500 UI; body 16.5px (17.5px from 960px), line height 1.7.
- Labels, dates, categories: **Inter**, uppercase, letter-spacing 0.06em.
- Logo wordmark ("AYAM / STRATEGIES") keeps Fraunces 600 and IBM Plex Mono, loaded only for its own letters.
- The hyphen character comes from the visitor's Helvetica/Arial ("AYAM Hyphen" face) because Inter's hyphen is nearly en-dash width.
- Arabic, Chinese, Japanese and Korean use their script fonts (IBM Plex Sans Arabic, Noto) for non-Latin text.

## Shape and motion
- Corner radius 2px. No drop shadows on cards. No gradients on content.
- Motion is limited to existing reveal and slide effects; `prefers-reduced-motion` is respected.

## Component classes to reuse
- Page shell: `.ob-root`, `SubpageNav`, `.ob-method.sp-main`, `SiteFooter`.
- Headings: `.ob-kicker`, `.sp-h1`, `.ob-lead.sp-lead`.
- Sections: `.sp-section`, `.sp-pair` + `.ob-glass.sp-box`, `.sp-list`, `.sp-num`, `.sp-links`.
- Cards: `.sp-cards` > `.ob-glass.sp-card` (`.sp-card-q`, `.sp-card-body`, `.sp-card-more`).
- Evidence rows: `.sp-example` > `.sp-example-row`, with `em[data-tag="Verified|Estimate|Assumption|Unknown"]`.
- Verdicts: `.be-verdict` + `.is-go` / `.is-wait` / (default = STOP) / `.is-brief`.
- Calculators: `.be-grid`, `.be-form`, `.be-field`, `.be-input`, `.be-result`, `.be-stats`, `.be-stop`.
- Tables: `.a-table` (wrap in `.ex-scroll` on narrow screens).
- Calls to action: `SubpageCta`, `.ob-cta`, `.ob-cta-ghost`.

## Release 2 additions (existing tokens only)
- Typography depth block before the per-script rules in `src/styles.css` (line heights, tracking, spacing). Delete the block to revert.
- `.a-reviews.is-4` four-across variant of the "What I review" cards for home sections.
- Navigator (`.nav-*`), research exhibit (`.ex-chart*`), print rules, and header links that collapse into the menu below 1280 px.

## Release 3 typography and motion (current)
- Headings and card titles: **Newsreader** (Google Fonts), 400, optical size 18 for a softer look. Reading text, verdicts and answers: **Source Sans 3**.
- Navigation, buttons, forms, tables, labels and numbers: **Source Sans 3** (Google Fonts) 400 / 500 / 700.
- Numbers, dates, labels, metadata: **Source Sans 3**; labels bold uppercase, 11–13px, 0.06em. Homepage hero label `.a-kicker-lg`: Source Sans 3 700, 17–24px, 0.1em, balanced wrap (never breaks at "owner-")
- Both text faces load from Google Fonts. The logo wordmark still loads Fraunces and IBM Plex Mono for its own letters only.
- Page width: 1,400px from 1440px screens, 1,520px from 1800px.
- Dropdowns: always `Select` from `src/components/select.tsx`, never a native `<select>`.
- Motion rules: one slider per page, no autoplay, reveals once, hover lift ≤ 6px, buttons never scale above 1.0 on hover, everything off under `prefers-reduced-motion`.

## Release 4 case studies (existing tokens only)
- Tags: `.cs-tags` (industry chip in oxblood, service and outcome in muted).
- Headline metric: `.cs-hero-metric` (case page) and `.a-cs-metric` (home slider): number in navy, label, evidence tag.
- Approach: `.cs-steps` numbered rows; interventions: `.cs-int` grid of `.sp-box` panels; impact: `.cs-metrics` on the evidence-row style.
- Realized-results note: `.cs-realized` (brass rule, italic). Filters: `.cs-filters` with `Select`, `.cs-clear`, `.cs-count`.
- Cards: `WorkCard` = `.sp-card.cs-card` with `.cs-card-ind` and `.cs-card-metric`.
