# CreditPath navigation and language support

Start a fresh local build with `node advisor/serve.mjs` and open the address it prints. The launcher snapshots the repository on startup. Restart it after editing files. Use `PORT=8001 node advisor/serve.mjs` if another build is already running on 8000.

## Routes

| View | Bookmark |
| --- | --- |
| Home | `#/` |
| Start college | `#/start-college` |
| Transfer credits | `#/transfer-credits` |
| Semester Plan | `#/semester-plan` |
| Financial aid | `#/financial-aid` |
| Cost Comparison | `#/cost-comparison` |
| Scholarships & Grants | `#/scholarships` |
| Loans & Other Aid | `#/loans-and-other-aid` |
| My Deadlines | `#/deadlines` |
| SAP Appeal Tracker | `#/sap-appeal-tracker` |
| Advisor Email Draft | `#/advisor-email-draft` |
| AI Advisor | `#/ai-advisor` |
| FAQ & Resources | `#/resources` |

`#/home` and `#/loans` are aliases. Invalid view hashes are replaced with the Home route, or the default view for an active example. Example links preserve their existing `?example=` selection. In-app navigation creates a history entry only when the hash changes. Back and Forward restore the active sidebar item, heading and recorded scroll position. The desktop and mobile skip link focuses the workspace while keeping the current route. The URL contains a view identifier and, when used, a predefined example identifier.

Reload restores the selected view and locally saved profile, language, reviewed courses, plan and aid information. Unsaved transcript rows, conversation turns, and private email edits stay in the current tab session. Review and save course changes before refreshing. Changing the interface language or moving between views in the same tab preserves private draft edits and unsubmitted aid amounts for the current budget. Importing a valid plan backup asks for confirmation before replacing the current profile’s saved data.

## Finding and registering tools

Open **FAQ & Resources**, then **Find a CreditPath tool**. Search by a view name or a task such as uploading a transcript, calculating tuition, checking graduation requirements or application dates, finding scholarships, estimating a loan payment, preparing a SAP appeal, or drafting an email. The same lookup can resolve an explicitly worded navigation question in the Advisor. Search is local. A result can focus an existing control or open its existing dialog after the user chooses it.

Register a major view by following the existing sidebar pattern. Add an anchor with a unique hash and a stable `data-tab`, and give its corresponding section the same ID followed by `-panel`. Register any focusable secondary control in `advisor/navigation.js` with a stable selector and feature ID. If the control is searchable, add local-language terms for that ID in `workspace/discovery.js`. Keep actions that write or delete data on their existing confirmation path. For visible copy, add a stable `HUB_COPY` key for new UI and fill the matching keys in `workspace/copy.js`. Existing phrase-based translations can be extended there by exact English template and locale.

## Copy inventory

Run `CREDITPATH_COPY_REPORT=1 node --test workspace/test.mjs` for the keyed and phrase counts. These figures measure registered copy, including some legacy phrases. They do not measure every dynamic sentence or certify the translations.

| Language | Keyed interface entries | Phrase entries | Generated content |
| --- | ---: | ---: | --- |
| English | 174/174 | 847/847 | Source language for the built-in guide and drafts |
| Spanish | 174/174 | 847/847 | Curated guide answers and localized draft templates |
| French | 174/174 | 847/847 | Localized draft templates and navigation, partial offline guide |
| Chinese | 174/174 | 847/847 | Localized draft templates and navigation, partial offline guide |
| Vietnamese | 174/174 | 847/847 | Localized draft templates and navigation, partial offline guide |
| Burmese | 174/174 | 847/847 | Localized draft templates and navigation, partial offline guide |
| Arabic | 174/174 | 378/847 | Localized draft templates, RTL interface text and limited offline guide |
| German | 174/174 | 378/847 | Localized draft templates and limited offline guide |

Arabic and German have localized navigation, Advisor controls, transcript notices, loan and credit labels, aid checklists, deadlines and email templates. Missing phrase translations fall back to English, particularly detailed college policy notes, some scholarship and aid descriptions, some advanced program results, and some appeal draft text. Course codes, official names, grades, URLs and student-authored text retain their source form. Native browser validation messages can follow the browser's own language setting. Arabic uses document-level RTL with the workspace and sidebar grid kept in its existing arrangement. Urdu and the other optional languages are not exposed. OCR language support remains English.

Connected Advisor requests use a validated language ID. Live model quality across the eight languages requires authenticated provider testing. Browser verification uses the local guide and the existing mocked provider tests.

## Verification and build

```sh
node --test workspace/test.mjs advisor/test.mjs transcript/test.mjs
node build.mjs
node --test workspace/browser-test.mjs advisor/browser-test.mjs transcript/browser-test.mjs
CREDITPATH_BROWSER=webkit node --test workspace/browser-test.mjs transcript/browser-test.mjs
```

Install Playwright and browser binaries for browser tests. Set `CREDITPATH_NAV_BEFORE` to an absolute path to a previous Worker bundle for English screenshot comparison. The comparison masks the guided next-step link where its destination changed. Static view routing needs no server rewrite rules. Keep the `workspace/` JavaScript assets alongside the site or build the existing Worker bundle with `node build.mjs`. Remote hosting was outside this verification.

## Integrating with teammate branches

Keep the frontend, Worker routes, static asset manifest, and database migrations together. In the checked-in remote references, a read-only comparison of `origin/angel` with the committed `EricaG` baseline identified common changes in `README.md`, `build.mjs`, `index.html`, and `index.js`. Recheck against the latest team branch before merging.

- Preserve both API handlers. Keep the newer Advisor consent, validation, provider request, and shared quota logic alongside the separate credential evaluation route. Retain the directory, workspace modules, embedded readers, and transcript samples in the build manifest, including their existing URLs and MIME types.
- Register new sections through the sidebar and the matching `-panel` ID. Keep route identifiers independent of the displayed language. Extend the existing feature registry for searchable controls and resolve labels from the rendered interface.
- Apply the Advisor quota migration before enabling connected AI. If the credential evaluation cache is integrated, retain its separate migration and journal entry. The current local SQLite adapter implements the Advisor quota operation. A merged credential cache route needs local adapter coverage for its additional database calls.
- Deploy the generated Worker only if the host supports its API routes and `DB` binding. Configure `OPENAI_API_KEY` as a server-side secret for connected AI, with an optional `OPENAI_MODEL` override. Static hosting supports the local guide, transcript extraction, and template email drafts without a provider. Include the raw asset directories and readers in a static deployment.
- Run the three automated suites and the Chromium and WebKit checks after combining teammate changes. In particular, exercise transcript selection, confirm an import replacement, check the 13 hash routes, and verify the consent switch, clipboard, and language changes.
