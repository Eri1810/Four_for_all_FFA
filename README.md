# CreditPath Demo 10

Preview the site locally from this directory.

    python3 -m http.server 8000 --directory public

Open http://localhost:8000 in a browser.

The local site includes college and transfer planning, semester costs, aid resources, and the built-in AI Advisor guide. Open Plan files to import or export a JSON plan or print a PDF summary.

For the hosted build, run `node scripts/build.mjs`. The output is `dist/server/index.js`. Connected AI uses a server-side API credential and the D1 binding in the hosting manifest. A separate deployment needs its own Site project ID.
