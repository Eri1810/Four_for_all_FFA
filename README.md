# CreditPath Demo 10

Preview the site locally from this directory.

    python3 -m http.server 8000

Open http://localhost:8000 in a browser.

The local site includes college and transfer planning, semester costs, aid resources, and the built-in AI Advisor guide. Open Plan files to import or export a JSON plan or print a PDF summary.

For the hosted build, run `node build.mjs`. The output is `dist/server/index.js`. Connected AI uses a server-side API credential and the D1 binding in the hosting manifest. A separate deployment needs its own Site project ID.

## EricaG integration

Serve the repository root for static hosting. Keep `workspace/`, `advisor/`, `transcript/`, and the root image and reader files together. Run `node build.mjs` for the hosted Worker. Connected AI requires an `OPENAI_API_KEY` server secret, a D1 binding named `DB`, and the existing `0000_advisor_daily_usage.sql` migration.

Run the integration and transcript checks from the repository root.

    node --test workspace/integration.test.mjs transcript/test.mjs

The language selector includes Arabic and German. Some redesigned prose, built-in Advisor answers, and localized drafts still fall back to English. The Advisor’s New York directory is the historical 2024 IPEDS snapshot. Transcript processing runs in the browser, and OCR uses English recognition data. Drafts are editable and can be copied or opened in an email app.
