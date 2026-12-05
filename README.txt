CreditPath Demo 6
=================

This ZIP contains the source code for the published CreditPath Professional
site, version 8.

Open the demo
1. Extract the entire ZIP.
2. Open public/index.html in a modern browser. Keep public/assets alongside it.
3. Choose Transfer credits, then AP Credit Checker, or try the BMCC to Baruch example from the home page.

If your browser limits file access, run this from the extracted folder:
  python3 -m http.server 8000 --bind 127.0.0.1 --directory public
Then open http://127.0.0.1:8000/ in your browser.

Live site
https://creditpath-professional.heinhtetaung783.chatgpt.site/

Build the hosted Worker
  node scripts/build.mjs
For a separate deployment with connected AI, configure OPENAI_API_KEY and the
D1 database binding named DB, then apply the migration in drizzle/.
