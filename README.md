# CreditPath Student Hub

CreditPath is a multilingual college planning hub for New York City students. It includes college and transfer planning, semester cost comparisons, aid resources, an application checklist, and a built-in AI Advisor guide. Open **Plan files** to import or export a JSON plan or print a PDF summary.

## Run locally

Serve the repository root and open http://127.0.0.1:8000.

    python3 -m http.server 8000 --bind 127.0.0.1

Keep the `workspace/`, `advisor/`, and `transcript/` directories with the root image and course reader files. Transcripts are processed in the browser. OCR uses English recognition data. The Advisor's New York college directory uses the historical 2024 IPEDS snapshot. Some Advisor answers and email drafts fall back to English.

## Build and test

Run `node build.mjs` to bundle the hosted Worker at `dist/server/index.js`. A separate Sites deployment needs its own project ID. Connected AI uses an `OPENAI_API_KEY` server secret and a D1 binding named `DB` with the `0000_advisor_daily_usage.sql` migration.

Run the integration, transcript, and credential directory tests with Node.js 24 or later.

    node --test workspace/integration.test.mjs transcript/test.mjs tests/credential-evaluations.test.mjs

## International Credential Evaluation

Apply `0001_credential_evaluation_cache.sql` to the existing `DB` binding to retain the verified directory across Worker instances. The first directory request after each 24-hour window checks CUNY’s access policy and refreshes the undergraduate agency list when permitted. CUNY’s current robots.txt disallows general crawlers. The verified snapshot in `index.html` remains available and records the official agency pages for contact details and rush-service availability.
