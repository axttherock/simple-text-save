# First Look funnel

Pages: `/first-look` (landing + enquiry form), `/thank-you` (noindex). Endpoint: `POST /api/first-look`.

## Where enquiries go
1. Browser sends the form to `/api/first-look`: honeypot, minimum 4 s time-to-submit, full server-side validation and sanitizing (`src/lib/first-look.ts`).
2. Server returns the cleaned payload; the browser relays it to FormSubmit's AJAX endpoint for **ayam.analytics@gmail.com** (same inbox as the #book form) with subject `New First Look enquiry — {company}`.
   (FormSubmit's Cloudflare check blocks server-to-server calls from Vercel, so the relay must come from the browser.)
3. Only a confirmed FormSubmit success sets the conversion flag and redirects to `/thank-you`.

**Store of record: the inbox.** FormSubmit needs a one-time activation: click "Activate Form" in the FormSubmit email sent to ayam.analytics@gmail.com.

Optional second store: set Vercel env var `LEADS_WEBHOOK_URL` (e.g. a Google Sheets Apps Script web app, Zapier/Make/Airtable webhook). Each valid lead is POSTed there as JSON (best effort).

## Google Tag Manager / Google Ads
Set Vercel env vars (Production) and redeploy:
- `VITE_GTM_ID` = `GTM-XXXXXXX` (optional)
- `VITE_ADS_ID` = `AW-XXXXXXXXX`
- `VITE_ADS_LABEL` = conversion label from Google Ads (Goals → Conversions → your action → Tag setup → "send_to": `AW-…/LABEL`)

Nothing loads while they are empty. All config lives in `src/lib/analytics.ts`.
On `/thank-you`, after a real submission only: `dataLayer.push({event:'generate_lead', form:'first_look'})` and, if Ads is set, `gtag('event','conversion',{send_to:'AW-…/LABEL'})`. Fires once (sessionStorage flag cleared); direct visits and refreshes do not fire.
In GTM, trigger your Ads conversion tag on Custom Event `generate_lead` (and do not also set VITE_ADS_* or it counts twice).
