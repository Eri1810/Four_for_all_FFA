CreditPath Demo 6
=================

Run from the repository root with Node.js 22 or newer:
  node advisor/serve.mjs

Open http://127.0.0.1:8000/ in a browser. Try the BMCC to Baruch example
from the home page or open the AI Advisor.

Build the hosted Worker:
  node build.mjs

To enable connected AI on a hosted deployment, configure OPENAI_API_KEY and
the D1 binding DB, and apply 0000_advisor_daily_usage.sql if needed.

See advisor/README.md for documentation, tests, and directory coverage.
