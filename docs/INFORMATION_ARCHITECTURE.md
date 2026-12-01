# Information architecture

## Live after Release 1
```
/                         Home (master-plan order, see Navigation below)
/capabilities             8 capabilities  → /capabilities/{strategy, growth, financial-analysis, operations, pricing, data-analytics, decision-assurance, acquisition-analysis}
/industries               8 industries    → /industries/{healthcare-dental, professional-services, manufacturing, construction-hvac,
                                                         retail-consumer, technology-saas, logistics-distribution, hospitality}
/our-work                 11 case studies → /our-work/{slug}   (filter: industry, service, outcome; 2 client engagements, figures withheld; 8 independent; 1 diagnostic)
/methodology              Evidence labels, verdicts, reversal thresholds, small tests, writing standards, sample report
/about                    Founder profile, principles, scope
/decision-lab             Tools → /decision-lab/{hiring, cash-runway, pricing-impact, expansion}, /break-even (also /decision-lab/break-even → 301), enrollment-hours model, /checklist
/insights                 Research library → /insights/{slug} (5 articles) + guides + analyses
/search                   Site search (noindex)
/decisions, /decisions/{slug}   Decision guides (existing)
/break-even, /checklist, /first-look, /for-accountants, /privacy, /terms, /thank-you   (existing, unchanged URLs)
```
All capabilities and analyses are published as of Release 2.

## Navigation
- Home header: Capabilities · Industries · Our work · Insights · Decision Lab · Pricing · [Request a private consultation]; below 1280 px Insights and Decision Lab move into the menu, below 1100 px Industries too.
- Home page order: Hero → Research → Decision Navigator → Capabilities → Industries → Tools → How it works → Sample analyses → Independence → Pricing → Founder → FAQ → Consultation.
- Sub-page header: Home · Capabilities · Industries · Our work · Decision Lab · Guides · [Request a private consultation] (some links hide on narrow screens).
- Footer: Services (Capabilities, Industries, Methodology, Pricing, Sample report, FAQ) · Free tools (Decision Lab, calculator, guides, checklist) · Company (About, Our work, For accountants, Contact, Privacy, Terms).

## Cross-linking
Our Work ↔ Capabilities ↔ Industries ↔ Decision guides ↔ Calculator, all ending in the consultation CTA (`/#book`).

## Planned (master plan §8), not yet built
`/research` (library is at `/insights`), `/insights/topics/*`, second-release Decision Lab calculators, `/pricing` (pricing stays on the home page with the region picker), `/business-intelligence`, `/client`. `/ask-ayam` is not planned while it would need a paid AI API.
