# CreditPath Academic Advisor

## Run and test

From the repository root with Node.js 22 or newer:

```sh
node advisor/serve.mjs
node --test advisor/test.mjs
node build.mjs
```

Open http://127.0.0.1:8000/#/ai-advisor. The local server uses the bundled Worker and starts in guide mode when a key is absent. It prints the listening address and remains active until you press Ctrl+C. If port 8000 is occupied, run `PORT=8001 node advisor/serve.mjs` and open the printed address. If a restricted runner denies the localhost listener, launch the server from your regular terminal. A startup failure exits with a diagnostic. A plain HTTP server started in the repository root also works for guide mode. Direct `file:` access supports local navigation and built-in records, with the federal institution directory available when served over HTTP.

The build writes `dist/server/index.js` for hosting and `dist/server/index.mjs` for Node. Pass a path to `build.mjs` to write only the Node bundle to that directory. The default build copies existing Sites hosting metadata when present. This checkout has no Sites hosting metadata.

Run the desktop and mobile browser tests with Playwright installed locally, or point `CREDITPATH_PLAYWRIGHT` at a Playwright ES module installed in a separate directory:

```sh
npm install --no-save playwright
npx playwright install chromium
node --test advisor/browser-test.mjs
```

The suite exercises the bundled Worker from Chromium. It uses mocked connected replies and asserts that browser page errors and unexpected external requests are absent. Rerun both suites after other branches are integrated.

## Connect OpenAI locally

1. Use Node.js 22.13 or newer and obtain an API key for an OpenAI project with access to your intended model. Model calls can incur charges.
2. In zsh, read the key without displaying it or putting it in shell history. Set `OPENAI_MODEL` only if your project uses a different Responses API model.
   ```sh
   read -rs 'OPENAI_API_KEY?OpenAI API key: '
   export OPENAI_API_KEY
   ```
3. Start `node advisor/serve.mjs`, open the printed address, and check `/api/advisor` for `{"available":true}`.
4. Open the advisor, enable connected AI for the session, and ask an educational question such as “Can I transfer from BMCC to Columbia?” A successful model reply carries the Connected AI label. The server logs a bounded provider error code when a configured request fails.

The launcher creates a local SQLite quota database at `~/.creditpath/advisor.sqlite` when a key is configured. Set `CREDITPATH_ADVISOR_DB` to use a different path. The local database enforces the same daily limit with the shared migration and reservation SQL.

## Hosted connected AI and privacy

The hosted Worker uses the existing OpenAI Responses API. Configure a secret `OPENAI_API_KEY`, bind the existing D1 database as `DB`, and apply `0000_advisor_daily_usage.sql` to a database that has not applied it yet. Optionally set `OPENAI_MODEL` to a model your project can access that supports the Responses API and the request parameters. The default remains `gpt-6-luna`. The 50-request daily limit is reserved atomically in D1 and resets on the UTC date boundary.

`GET /api/advisor` reports whether the key format and D1 binding are configured. An opted-in POST exercises authentication, model access, quota and the database migration. The browser distinguishes built-in, connected and fallback answers. Automated tests use mock provider responses. The local launcher test also exercises the SQLite quota without sending a provider request.

Connected AI is opt-in for the active profile session. The Worker requires an opt-in flag and a same-origin browser request. The flag is a consent signal. The endpoint is public and the global quota bounds usage. The browser sends the current question, up to four recent non-navigation questions from that profile’s selected thread, college route, program, and language. The browser and server redact common identifiers and reject obvious pasted documents. Free-form text can still contain personal details. Course files, grades, aid selections, identities, and saved plans stay in the browser. Profile switching disables connected AI and aborts an outstanding request. Provider input uses a fixed HTTPS endpoint and disables response storage with `store: false`. The browser renders replies as text and resolves links from the reviewed source registry.

## Register a CreditPath feature

`navigation.js` owns the browser registry. Add a feature with `CreditPathNavigation.register()` using a stable ID, a stable selector, an intent regular expression, and a function that describes how to use the element. Give your control a stable ID or a semantic data attribute when building it. Add a fallback page only if the control lives outside a routed section. A control inside a routed `section[id$="-panel"]` inherits that route at runtime.

```js
CreditPathNavigation.register({
  id: 'my-feature',
  selector: '[data-creditpath-feature="my-feature"]',
  intent: /find my feature/i,
  describe: ({ name, language }) => language === 'es' ? `Abre “${name}”.` : `Open “${name}”.`,
});
```

Provide an `available(context)` predicate when availability depends on workflow. The resolver checks native disabled state, semantic disabled flags and conditional visibility. Provide `modifiesData` and `confirmation` metadata for consequential controls. The advisor only runs the site router, opens one of the explicitly mapped local dialogs, or focuses and highlights the control. The student activates the control using the original application workflow and its confirmation, where applicable. Model replies never supply callable actions. Update the registry and browser coverage when a stable selector or routing API changes.

## Sources and coverage

The directory contains **405** records marked active in the **2024 IPEDS Institutional Characteristics Directory** for New York. It includes IPEDS identifiers, reported names and aliases, location, sector, highest offering, undergraduate and graduate flags, and reported website, admissions and aid URLs where present. IPEDS coverage depends on reporting status and the vintage. Branch locations, nonreporting schools, closures since the snapshot, and registered programs may differ from NYSED’s inventory. IPEDS-reported URLs are syntax-screened directory metadata. Advisor citations point to reviewed policy sources and the federal directory.

The advisor can find a known institution by name or alias and list a sample of institutions by a matching city or county. **Five** institutions have an initial reviewed transfer policy record, and **400** entries have directory coverage only in the new corpus. The five are Columbia University, Cornell University, New York University, Stony Brook University and Syracuse University. Existing CUNY course-match and program rules operate separately and retain their original provenance. The new policy coverage focuses on official next steps and does not include a statewide course-equivalency database, institution-specific deadlines, or complete program catalogs. Connected AI supports all six website languages. The greeting, input placeholder and advisor status and feedback messages are localized in all six. The curated knowledge records and common aid replies have Spanish text. Some guide routes and generated plan explanations continue to rely on existing localization coverage.

- [IPEDS HD2024 directory ZIP](https://nces.ed.gov/ipeds/datacenter/data/HD2024.zip), [NCES College Navigator](https://nces.ed.gov/collegenavigator/), and [NYSED authorization and accreditation](https://www.nysed.gov/college-university-evaluation/authorization-and-accreditation)
- [CUNY transfer credits](https://www.cuny.edu/admissions/undergraduate/transfer/credits/), [SUNY transfer admissions](https://www.suny.edu/attend/get-started/transfer-students/), [SUNY Transfer Paths](https://step.transfer.suny.edu/paths/), and [SUNY course equivalencies](https://www.suny.edu/attend/get-started/transfer-students/course-equivalencies/?view=ada)
- [CUNY College Now](https://www.cuny.edu/academics/current-initiatives/p20/college-now/), [College Board AP credit and placement](https://apstudents.collegeboard.org/getting-credit-placement), [International Baccalaureate university recognition](https://www.ibo.org/university-admission/find-countries-and-universities-that-recognize-the-ib/), and [University at Buffalo combined degree programs](https://publichealth.buffalo.edu/home/mph-program/graduate-admissions/100--online-mph-programs.html)
- [Federal Student Aid glossary](https://studentaid.gov/articles/financial-aid-dictionary/) and [HESC guidance for transfer students](https://hesc.ny.gov/adultreturning-students/transfer-students)
- [Columbia Engineering admissions](https://www.engineering.columbia.edu/admissions-aid/undergraduate-admissions), [Cornell transfer admissions](https://admissions.cornell.edu/how-to-apply/transfer-applicants), [NYU undergraduate transfer policies](https://bulletins.nyu.edu/nyu/policies/transfer/), [NYU graduate engineering policies](https://bulletins.nyu.edu/graduate/engineering/academic-policies/), [Stony Brook transfer admissions](https://www.stonybrook.edu/undergraduate-admissions/transfer/), and [Syracuse transfer admissions](https://www.syracuse.edu/admissions-aid/application-process/transfer/)

To refresh the pinned 2024 dataset, download the NCES ZIP and run:

```sh
python3 advisor/import-directory.py /path/to/HD2024.zip
node --test advisor/test.mjs
```

To move the snapshot forward, review the new IPEDS data dictionary, update the pinned ZIP and CSV version in the importer, verify alias overrides against UNITIDs, and rerun the tests. To add policy coverage, read the official policy, register its HTTPS URL, add a date and institution ID in `knowledge.js`, state its scope and catalog year where known, and add a retrieval test. Keep equating a course to an institution’s documented credit rule in the existing course engine.

## Advisor email drafts

Open Advisor Email Draft, enter an optional question, and choose Rebuild draft or press Enter. The plan’s existing email action opens a draft for the current route. Needs confirmation opens the draft for that course. An eligible Advisor reply can open a draft scoped to that question. The email editor remains editable, and rebuilding asks before replacing manual edits. Drafts and recent activity are kept in browser memory for the current page session.

When there is no prompt, the draft can use a recent course result, an admissions or scholarship action, or a relevant question from the selected Advisor conversation. It uses the topic and relevant course identifiers, without copying the activity history into the message. The draft distinguishes course progress and pairs any possible equivalency with a request for confirmation. It uses existing plan contacts and directory pages and leaves the address empty when there is no matching verified contact.

The local template works without a provider. If connected AI is already enabled, eligible draft requests can ask the shared `/api/advisor` endpoint to rephrase the question paragraph. The request sends an allowed topic, language and consent flag. The Worker constructs the text to rephrase. The student’s prompt, plan, recipient, course list and conversation stay in the browser for this workflow. The local draft is available immediately and remains if the response fails validation. Subject, recipient, course facts and closing come from local context. Use Copy draft or Open email app after reviewing the result. CreditPath does not send the email.
