# Four_for_all_FFA
CreditPath is a multilingual college planning hub for NYC students. Explore CUNY programs, build a semester plan, see how transfer credits may count toward your degree, compare tuition and living costs, track financial aid and deadlines, and get guidance from an AI advisor.

## Preview the AP Credit Checker

Open `index.html` in a browser and choose **Transfer credits → AP Credit Checker**. For a local server, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open `http://127.0.0.1:8000/#/transfer-credits/ap-credit-checker`.

Try **Calculus AB** at **John Jay College of Criminal Justice** with a score of 3 for a verified award. Try **Precalculus**, score 5, at **New York City College of Technology** for an unverified result with an official policy link.

Choose **Compare NYC Colleges**, select an AP exam and score, and submit to compare colleges with verified rules for that exam. The comparison uses the same policy data as the single-college checker.

## Maintain the AP data

- `ap-school-directory.js` stores campus addresses, search aliases, campus sources, and sample NYSED undergraduate program codes where available. Reuse an institution ID across its locations and give each campus or distinct policy option a stable campus ID.
- The `apSources` map in `ap-school-directory.js` stores the official AP policy or college contact by directory ID. Add `policy` when an official policy is available or `contact` for a verified college office. These links support lookups with an unverified result.
- `ap-credit-policies.js` maps directory IDs and exam IDs to explicit score lists. Cite the school's official AP chart or catalog. Record the published course, elective credit, or placement and include the credit amount when published. Use the `placement` field when the policy lists a separate placement course alongside credit. Use `no-credit` only when the source confirms it for those scores.
- The directory starts with NYSED’s five NYC judicial districts. The Inventory of Registered Programs establishes undergraduate degree offerings, and current campus pages and Regents actions confirm addresses and changes such as closures and mergers. The list includes named campuses with in-person undergraduate semester programs. Gamla College has registered associate degrees and current enrollment was unavailable. [NYSED directory](https://www.nysed.gov/higher-education/higher-education-institutions-sector-and-judicial-district) · [Inventory of Registered Programs](https://www2.nysed.gov/heds/IRPSL1.html)
