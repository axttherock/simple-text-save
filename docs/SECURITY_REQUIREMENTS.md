# Security requirements

## Current state (Release 1)
- No new server endpoints, no new data storage, no new third-party scripts, no new environment variables.
- The interactive model runs entirely in the browser; inputs are never sent anywhere or to analytics.
- Server-side secrets stay server-side: `LEADS_WEBHOOK_URL`, `DATABASE_URL`, auth credentials. Only `VITE_`-prefixed variables reach the browser.
- No API keys in the repository (checked: none in `src/` or `public/`).

## Rules for later releases
- **Forms:** validate on the server, rate-limit, keep the honeypot, never echo user input into HTML.
- **Analytics:** never send financial inputs, consultation text or personal data as event properties.
- **AI assistant (if ever added):** server-side key only, retrieval from approved content only, citations, rate limits and a hard monthly budget, prompt-injection defences, no storage of conversations without disclosure and consent, no legal/tax/investment advice.
- **External data (FRED, Census, BLS):** keys server-side, responses cached, stale-data warnings, official licensing respected.
- **Client portal:** role-based access, tenant isolation enforced on the server, private storage with expiring signed URLs, encryption in transit and at rest, audit logs, retention and deletion procedures, upload validation, `noindex`. No confidential documents accepted until a security test passes.
- **Dependencies:** no new paid services or packages without owner approval; check official docs before upgrades.
