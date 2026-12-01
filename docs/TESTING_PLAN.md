# Testing plan

## Every release
1. `npm run typecheck` — must pass. (Run a build first if new routes were added, so `src/routeTree.gen.ts` regenerates.)
2. `npm run lint` — no new errors beyond the 3 pre-existing ones listed in `WEBSITE_AUDIT.md`.
3. `npm test` — on Node ≥ 22.6. Includes `src/lib/enrollment-model.test.ts`.
4. Build: `PATH="$PWD/node_modules/.bin:$PATH" node scripts/with-app-env.mjs vite build` (the `build` script also runs DB migrations).
5. Browser checks at 375 px and desktop, in light and with the device set to dark (the site must stay white):
   - one `<h1>` per page, no horizontal overflow, images have `alt`;
   - every internal link resolves; unpublished items return "Page not found";
   - no console errors other than intentional 404s.
6. Keyboard: tab through header, menu, forms and calculators; focus is visible.

## Calculators
All arithmetic lives in pure functions with unit tests: known-good values from the source workbook, zero values, division by zero, negative and extreme inputs. Invalid input shows a message, never a made-up number.

## Release 1 results (1 December 2026)
| Check | Result |
|---|---|
| Typecheck | Pass |
| Lint | 3 errors, 4 warnings — identical to baseline, none in new files |
| Model tests | 6/6 pass (compiled with `tsc` and run with Node 20's test runner) |
| Build | Pass |
| 19 routes at 375 px | No overflow, one h1 each, no missing alt text |
| Internal links | 47 checked, 0 broken |
| Dark-mode device | Site renders white |
| Held items | Return "Page not found" as intended |

## Release 2 results (1 December 2026)
| Check | Result |
|---|---|
| Build, typecheck | Pass |
| Lint | 3 errors, 4 warnings — same as baseline; none in new files |
| Unit tests | 15/15 (calculators 9, enrollment model 6) |
| 27 routes at 375 px | One `<main>`, one h1, no overflow |
| Internal links | 61 checked, 0 broken |
| Navigator | Results correct; consent gate works; form prefilled; temporary storage cleared |
| Languages | de, ja, ar (RTL) checked visually; all 19 dictionaries valid JSON with 134 new keys |
| Pricing simulator | Hand-checked against the master-plan formulas |

Note: the existing page-transition code logs "Transition was aborted… Document hidden" when pages load in hidden frames (automated checks). Not caused by Release 2; consider catching the view-transition promise.
