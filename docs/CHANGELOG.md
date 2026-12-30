# Changelog

## Navy, charcoal and off white (branch `navy-palette`)
- **Colour:** navy replaces maroon for headings, links, buttons and labels; text is charcoal; the page is off white with white cards; the footer is deep navy. A muted red stays only for form errors, "stop" and negative chart bars.
- **Logo:** unchanged. Its maroon and gold are now fixed separately from the palette. The large background print keeps its drawing in a much fainter navy.
- **Type:** Newsreader for headings and card titles, Source Sans 3 for all reading text.
- **White space:** more room between and inside sections (block at the end of `src/styles.css`). Order, columns and copy unchanged.

## Missing files during a deploy (branch `missing-file-recovery`)
- **Cause:** the generated Vercel routes marked every `/assets/*` address as "keep for a year", 404s included. A visitor loading the page while a deploy switched over kept the 404 and saw the error page until they cleared their cache.
- **Hosting rule:** the one-year rule now applies only to files that exist (`cacheFoundAssetsOnly` in `vite.config.ts`).
- **Error page:** when a page file is missing, it fetches the files fresh and reloads by itself, up to three times. It is also light and readable now; its heading was dark on black for visitors using dark mode.

## Softer lettering (branch `softer-type`)
- Newsreader uses its softer, sturdier drawings (optical size 18 for headings, 12 for reading text) instead of the sharp large-size one. Large headlines are spaced slightly wider. Same fonts, sizes, colours and layout; logo unchanged.

## Newsreader and Source Sans 3, shorter disclaimer (branch `newsreader-source-sans`)
- **Fonts:** Newsreader for headings and reading text with optical sizes on; Source Sans 3 for navigation, buttons, forms, tables, labels and numbers. Replaces Georgia and Arial. Logo lettering, colours and layout unchanged.
- **Scripts:** Arabic, Chinese, Japanese and Korean keep their own fonts for non-Latin text.
- **Disclaimer:** "or a formal financial review" removed. Its translations are rewritten in all 19 languages.

## Proof line, three questions, payment line and footer proof (branch `proof-line-and-payment-copy`)
- **Proof line** under the hero intro and in the Diagnostic panel: no sales call, evidence in writing.
- **Up to three questions** (was six) in pricing, FAQ, booking steps, methodology and thank-you. The triage line has no number. The six check-ins are unchanged.
- **Case studies** are labelled "These cases come from complimentary engagements. Names removed." on the homepage, the list and every case page. Wording about clients confirming results removed.
- **Payment line** (bank transfer, no card) in pricing, a new FAQ entry and the footer. No bank account numbers.
- **Footer proof line** with proprietor and Udyam number (UDYAM-DL-09-0057647, official hyphenated form). GSTIN to be added only when supplied.
- **Contact route** (strip above the header, and in the footer) on every page.
- New homepage text translated into all 19 languages. Prices unchanged.

## Final price list, guarantee and wording (branch `final-price-list`, owner-approved)
- **Euro countries:** Diagnostic €900, standard Review €3,750 (dental €4,300 unchanged). **Switzerland:** Review CHF 3,500. **Japan:** Diagnostic ¥150,000, Review ¥650,000. **Singapore:** Review S$5,200.
- **Diagnostic / standard Review:** Canada C$1,350 / C$5,750, Australia A$1,450 / A$6,200, New Zealand NZ$1,750 / NZ$7,500, UAE AED 3,500 / AED 14,700. US and UK unchanged. Review + Test and Assured Rollout unchanged everywhere.
- **"Why this price" notes** rewritten where the new prices made them untrue.
- **Six written questions** (was five). **Decision floor** $50,000 / £40,000 (was $100k / £80k).
- **Guarantee:** missed delivery date = full refund and the report is still the client's; unclear verdict = one revision, then refund. Replaces "I keep working at no extra charge" (homepage, FAQ, terms section 5).
- **Removed** the lifetime-use privilege envelope under Review (`mystery-gift.tsx` and its styles).
- Changed text translated into all 19 languages.

## Local Diagnostic and dental prices (branch `local-diagnostic-prices`, owner-approved)
- **EU (DE, AT, NL, BE, IE, FR, IT, ES, PT, FI) and new Luxembourg:** Diagnostic €850, dental Review €4,300. Standard Reviews unchanged (Ireland and Luxembourg €3,800).
- **Luxembourg** added to the country selector in French, German and English, priced the same as Germany.
- **Switzerland:** Diagnostic CHF 850, dental Review CHF 4,200; standard Review stays CHF 4,500 (local market rate).
- **Japan:** Diagnostic ¥145,000, dental ¥675,000. **Singapore:** Diagnostic S$1,250, dental S$5,400.
- **Hero line** shows the visitor's local Diagnostic price outside the US and UK; US and UK unchanged.
- Fixed poor translations of the dental note ("Dental and healthcare practices:" and "Review + Test and Assured Rollout stay at the standard fees above.") in all languages.

## Tax wording (branch `vat-wording`, owner-approved)
- **UK:** "Prices invoiced in GBP. AYAM is not UK VAT-registered, so no UK VAT is added — the fee you see is the fee you pay."
- **All other countries:** "Fixed fee, invoiced in {currency}. AYAM adds no tax on top — the fee you see is the fee you pay." Replaces every "exclude VAT", "plus GST/SST" and "taxes as applicable" note. Terms section 3 says the same.
- Translated into all 19 languages; the old tax notes are removed from the dictionaries.

## McKinsey-style fonts and no page counts (branch `remove-page-counts`, owner-approved)
- **Fonts:** Georgia for headlines (substitute for McKinsey's Bower), Arial for body, buttons and bold uppercase labels (substitute for McKinsey Sans). Inter, Newsreader and IBM Plex Mono are no longer downloaded; the logo wordmark keeps Fraunces and IBM Plex Mono.
- **Hero label** "Business consulting for owner-led businesses" is now large bold caps (17–24px), balanced so it never breaks at "owner-".
- **No page counts:** "2-3 page", "2-page", "one-page" and "read in ten minutes" removed from the plans, Diagnostic card, stats, capabilities, terms and structured data; 10 strings retranslated into all 19 languages.

## Decision Diagnostic offer (branch `diagnostic-offer`, owner-approved)
- **Complimentary report removed:** hero line, "Introductory offer" block, sample-report note, accountant client note and terms section 6. `src/lib/offer.ts` and the `anchor` prices are deleted.
- **Decision Diagnostic** ($950 US / £750 UK; other countries see US$950 invoiced in USD) is the entry offer: hero line linking to `#diagnostic`, and a "Start here" card above the three plans. The fee is credited toward a full Review within 60 days.
- **No calls before payment:** scoping call, first consultation and confirm-a-time steps replaced with five written triage questions, written Q&A and a 90-day written scorecard. An optional results call after work starts. New "In writing" promise: no sales calls, no slide decks.
- **UK pricing:** Review £3,200, dental Review £3,600. US unchanged.
- **Payment copy:** bank transfer against a signed engagement letter and invoice; bank details only inside that signed process (homepage notes and terms section 4).
- 26 new homepage strings translated into all 19 languages; obsolete offer and call strings removed from the dictionaries.

## Release 4: case studies (branch `release-4/case-studies`, owner-approved content, not deployed)
- **11 anonymized case studies** in consulting format: client profile, challenge, approach (4–5 steps), key interventions, labeled impact metrics, realized-results note, CTA "Discuss a similar challenge". No names, places, dates or quotes; client figures withheld on the two client engagements; the bakery case is marked as a diagnostic.
- **Removed:** the Boston brokerage proposal and the fictional bookkeeping example. Their old URLs redirect (301) to `/our-work` and are gone from the sitemap.
- **Case studies page** (`/our-work`): filterable grid by Industry, Service and Outcome type (branded dropdowns, clear button, live count). Cards show industry, title, outcome headline, primary metric and "Read case study".
- **Per-case SEO** title and meta description from the data file.
- **Home page:** the case slider now shows the three featured cases (snack manufacturer, craft export, insurance agency) with outcome headline, industry, primary metric, challenge summary and "Read case study". 25 new strings translated into all 19 languages.
- Search and research library list cases as "Case study"; industry and capability pages link to related case studies.
- Files: `src/lib/our-work.ts`, `src/routes/our-work/index.tsx`, `src/routes/our-work/$slug.tsx`, `src/components/consulting-ui.tsx`, `src/components/assurance/page.tsx`, `src/lib/library.ts`, `src/routes/insights/index.tsx`, `src/routes/industries/$slug.tsx`, `src/routes/capabilities/$slug.tsx`, `src/styles.css` (Release 4 block), `src/lib/i18n/dict/*.json`, `public/sitemap.xml`.

## Release 3: premium polish (branch `release-3/premium-polish`, owner-approved plan, not deployed)
- **Header never overlaps:** the header checks its own fit and hides the tagline, then the least important links, showing the menu button when needed (all languages, home and sub-pages). Replaces fixed width cut-offs.
- **Fills large screens:** page width 1,120px → 1,400px (≥1440px) and 1,520px (≥1800px); hero 64–96px, section headlines 40–56px, body 17–19px.
- **Branded dropdowns:** `src/components/select.tsx` (WAI-ARIA select-only combobox) replaces all 10 native selects (Navigator, consultation form, First Look form).
- **Fonts:** Newsreader 300–400 (major headlines, research titles, editorial lines), Inter 400–500 (body, UI), IBM Plex Mono 400 (numbers, dates, labels, 0.06em). Logo lockup unchanged; the tagline's Fraunces italic is loaded again.
- **Motion:** 24px reveals with 100ms stagger (once), sub-page reveals, 5px card lift with shadow and title underline, button fill and 5px arrow, nav underline left to right, "How it works" line and step lights, 31-square chart for the 30-of-31 finding, faint layered hero panels with gentle mouse tilt. All off for reduced motion; tilt off on touch.
- **Sliders:** hero examples no longer autoplay (dots choose); "Sample analyses" is now the single case-study slider (5 cases, Previous / Next, no autoplay). 22 new strings translated into all 19 languages.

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
