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

## Preview CUNY Major Requirements

Open `index.html` in your browser. In the sidebar, choose **Start college**, then **CUNY Major Requirements**. Choose **The City College of New York**, search for **Computer Engineering**, and choose **Computer Engineering · B.E.** Expand **View required courses** below the entry requirements.

With the local server running, open the [major lookup](http://127.0.0.1:8000/#/start-college/major-requirements).

## CUNY major verification

The directory has 1,704 searchable degree and track entries across 23 CUNY selections. The count includes 591 Macaulay home-campus options. Macaulay describes its official listing as representative. Baruch entries combine the official degree maps and public program listings. [CUNY undergraduate programs](https://www.cuny.edu/admissions/undergraduate/programs/) · [CUNY college catalog links](https://www.cuny.edu/about/administration/offices/student-success-initiatives/academic-advisement-offices/) · [Macaulay home campuses](https://macaulay.cuny.edu/academics/macaulay-majors/) · [Baruch degree maps](https://www.baruch.cuny.edu/advisement/degree-maps/)

| College or program office | Searchable | Fully verified | Partially verified | Pending |
| --- | ---: | ---: | ---: | ---: |
| Baruch College | 83 | 37 | 46 | 0 |
| Borough of Manhattan Community College | 59 | 1 | 0 | 58 |
| Bronx Community College | 34 | 0 | 0 | 34 |
| Brooklyn College | 79 | 2 | 0 | 77 |
| The City College of New York | 87 | 19 | 66 | 2 |
| College of Staten Island | 63 | 0 | 0 | 63 |
| CUNY Baccalaureate for Unique and Interdisciplinary Studies | 2 | 2 | 0 | 0 |
| CUNY School of Labor and Urban Studies | 2 | 0 | 2 | 0 |
| CUNY School of Medicine | 1 | 1 | 0 | 0 |
| CUNY School of Professional Studies | 21 | 11 | 9 | 1 |
| Guttman Community College | 9 | 7 | 2 | 0 |
| Hostos Community College | 29 | 0 | 0 | 29 |
| Hunter College | 103 | 0 | 0 | 103 |
| John Jay College of Criminal Justice | 64 | 0 | 0 | 64 |
| Kingsborough Community College | 49 | 0 | 0 | 49 |
| LaGuardia Community College | 44 | 0 | 0 | 44 |
| Lehman College | 75 | 0 | 0 | 75 |
| Macaulay Honors College | 591 | 29 | 65 | 497 |
| Medgar Evers College | 33 | 0 | 0 | 33 |
| New York City College of Technology | 59 | 0 | 0 | 59 |
| Queens College | 108 | 0 | 0 | 108 |
| Queensborough Community College | 45 | 0 | 0 | 45 |
| York College | 64 | 0 | 0 | 64 |
| **Total** | **1,704** | **109** | **190** | **1,405** |

Fully verified means the card has an official entry policy and a verified degree section. Partial cards show the verified details and their remaining gaps. Pending cards link to the official listing and identify missing information when reviewed. A published discrepancy appears with both sources.

### City College of New York

Reviewed all 87 searchable CCNY options against the 2026–27 catalog and available admissions or department sources. **19 are fully verified, 66 are partial, and 2 are pending.** Verified options include Anthropology B.A., Architecture B.Arch., Architecture B.S., Biology B.S., Biology B.S. / M.S., Biology for Allied Health Professions B.A., Biomedical Engineering B.E., Biomedical Science B.S., Biotechnology B.S., Chemical Engineering B.E., Civil Engineering B.E., Computer Engineering B.E., Computer Science B.S., Early Childhood Education B.S., Earth Systems Science and Environmental Engineering B.E., Electrical Engineering B.E., Interdisciplinary Liberal Arts and Sciences (Worker Education) B.A., Mechanical Engineering B.E., and Sociology B.A. [CCNY undergraduate catalog](https://ccny-undergraduate.catalog.cuny.edu/programs) · [CCNY admission catalog](https://ccny-undergraduate.catalog.cuny.edu/admissions-and-aid/admissions)

Of the 87 options, 35 still have an entry-policy gap and 66 have a degree-requirements gap. These overlap. The catalog course lists still contain 442 distinct unresolved course records where CreditPath shows the official course link. Some plans need a current published course list, a concentration or partner rule, or clarification between conflicting sources. The two pending programs are Area Studies: Black–Puerto Rican–Jewish B.A. and Linguistics B.A. Their current catalog listings lack detailed Requirements tabs, and current department entry rules and courses still need confirmation. [Area Studies catalog listing](https://ccny-undergraduate.catalog.cuny.edu/programs/ASBPRJW-BA) · [Linguistics catalog listing](https://ccny-undergraduate.catalog.cuny.edu/programs/LINGSTC-BA)

The current Biomedical Science B.S./M.D. pathway uses the same School of Medicine curriculum in the CCNY and Medicine entries. CCNY’s earlier, separately registered Biomedical Science plan remains distinct. [School of Medicine catalog](https://med.catalog.cuny.edu/studenthandbook/bsprograminto/requirementsbadegree)

### Macaulay options at City College

Matched 60 of 85 Macaulay listings to CCNY plans. Within the 85 options, **15 are fully verified, 44 are partial, and 26 are pending.** The cards reuse verified home-campus requirements and source the Macaulay rules separately. Where a listing only identifies the standard plan, the card labels that scope and points joint-pathway students to their separate catalog entries. Biomedical Science has multiple CCNY plans, so its Macaulay card still needs an exact match. [Macaulay major listings](https://macaulay.cuny.edu/academics/macaulay-majors/) · [Macaulay 2026–27 handbook](https://macaulay.cuny.edu/docs/macaulay_student_handbook.pdf#page=17)

The overall Macaulay totals count verification of the home major. General honors requirements are linked for all 591 Macaulay options. The 25 unresolved CCNY matches have an explanation in the lookup. Unreviewed home campuses remain in the review queue.

The original verified cards remain available. CCNY Computer Engineering and Brooklyn Theater flags still identify missing credit details on individual listed alternatives. [CCNY Computer Engineering curriculum](https://www.ccny.cuny.edu/compeng/curriculum) · [Brooklyn Theater B.F.A. program](https://www.brooklyn.edu/academics/programs/theater-bfa/)

### CUNY School of Labor and Urban Studies

Both searchable B.A. programs have verified entry details, required courses, and electives. **0 are fully verified, 2 are partial, and 0 are pending.** The school and program sources give different 2.0 and 2.5 entry GPA thresholds. Labor Studies still needs clarification of the graduation GPA wording, residency, and how variable-credit electives meet its major credit minimum. Urban and Community Studies still needs clarification of free electives, the credit total for variable options, and a duplicated choice in the Labor concentration. [Labor Studies catalog](https://slu.catalog.cuny.edu/programs/LABR-BA/requirements-a9DDG) · [Urban and Community Studies catalog](https://slu.catalog.cuny.edu/programs/URBS-BA) · [School admissions requirements](https://slu.cuny.edu/admissions/undergraduate/admissions-requirements/)

### Guttman Community College

Reviewed all nine degree options. **7 are fully verified, 2 are partial, and 0 are pending.** The covered options include the officially listed Business Administration and Information Technology concentrations. The existing Health Information Technology card retains its credit-total discrepancy. [Guttman programs](https://guttman.cuny.edu/academics/) · [Guttman catalog](https://guttman.catalog.cuny.edu/programs) · [Guttman admissions](https://guttman.catalog.cuny.edu/admissions-aid/admissions)

- **Information Technology A.A.S.**. The department’s general internship statement differs from the published General alternatives and specialized capstone plans. Guttman still needs to clarify when INFT 204 is mandatory.
- **Business Administration A.A.**. See the remaining requirements identified in the card.

### Baruch College

Reviewed all 83 searchable options, including six added Applied Data Science and Artificial Intelligence concentrations from Baruch’s official program list. **37 are fully verified, 46 are partial, and 0 are pending.** The cards identify Zicklin’s entry routes, Weissman’s school-wide declaration rules, and Marxe’s in-person and online Public Affairs routes. [Baruch catalog](https://baruch-undergraduate.catalog.cuny.edu/programs) · [Zicklin B.B.A. eligibility](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/ug-eligibility-admission-criteria/) · [Weissman major declaration](https://weissman.baruch.cuny.edu/student-resources/declaring-a-liberal-arts-major/) · [Baruch degree maps](https://www.baruch.cuny.edu/advisement/degree-maps/) · [Applied Data Science and AI concentrations](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/)

Of these, 0 need additional entry verification and 46 need additional degree verification. These counts overlap. 310 distinct catalog course records still need titles or credit confirmation. Some concentrations still need their complete current checklists. The Cognitive Neuroscience B.S. concentration’s curriculum differs between the degree map and the department. Both sources appear in the card.

### Macaulay options at Baruch

Matched 35 of 38 listings with current Baruch plans. Among these 38 listings, **14 are fully verified, 21 are partial, and 3 are pending.** The cards also show Baruch’s separate honors requirements, including honors seminars and the 3.5 cumulative graduation GPA. Applied Data Science and Artificial Intelligence and Computer Science remain pending because Macaulay lists B.A. degrees and Baruch publishes B.S. degrees. The generic Liberal Arts listing still needs a distinct Baruch plan. [Macaulay home-campus majors](https://macaulay.cuny.edu/academics/macaulay-majors/) · [Baruch honors GPA](https://blogs.baruch.cuny.edu/honors/good-standing-in-honors/) · [Baruch honors courses](https://blogs.baruch.cuny.edu/honors/current/academics/honors-courses/)

<details>
<summary>Baruch program-by-program verification</summary>

| Program | Status | Remaining work |
| --- | --- | --- |
| [Accountancy B.B.A. · Accounting Analytics](https://www.baruch.cuny.edu/advisement/degree-maps/accountancy-bba-ana-cidm/) | Verified | Verified entry and degree sections. |
| [Accountancy B.B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/accountancy-bba-cidm/) | Verified | Verified entry and degree sections. |
| [Actuarial Science B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/actuarial-science-ba/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S.](https://baruch-undergraduate.catalog.cuny.edu/programs/ADSAI-BS) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Business Psychology](https://www.baruch.cuny.edu/advisement/degree-maps/applied-data-science-and-artificial-intelligence-business-psychology-track-bs/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Cognitive Neuroscience](https://www.baruch.cuny.edu/advisement/degree-maps/applied-data-science-and-artificial-intelligence-business-cognitive-neuroscience-track-bs/) | Partial | See linked source discrepancies on the card. |
| [Applied Data Science and Artificial Intelligence B.S. · Cybersecurity](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Entrepreneurship](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Journalism](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Marketing](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Operations and Decision Analytics](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Applied Data Science and Artificial Intelligence B.S. · Public Policy](https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/bs-in-applied-data-science-and-artificial-intelligence/domain-concentration-bs-adsai/) | Verified | Verified entry and degree sections. |
| [Arts Administration B.A. · Theatre Specialization](https://www.baruch.cuny.edu/advisement/degree-maps/theatre-arts-administration-ad-hoc-ba/) | Verified | See linked source discrepancies on the card. |
| [Arts Administration B.A. · Visual Arts Specialization](https://www.baruch.cuny.edu/advisement/degree-maps/arts-administration-ad-hoc-visual-arts-ba/) | Verified | Verified entry and degree sections. |
| [Biological Sciences B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/BIOSCI-BA) | Partial | The catalog lists 43 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Black & Latino Studies B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/black-and-latino-studies/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Business Communications B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/BUSCOM-BA) | Partial | The catalog lists 50 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Business Communications B.A. · Business Writing](https://www.baruch.cuny.edu/advisement/degree-maps/business-communication-business-writing-ba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Business Communications B.A. · Corporate Communication](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/business-communication-corporate-communication-ba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Business Communications B.A. · Graphic Communication](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/business-communication-graphic-communication-ba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Business Journalism B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/business-journalism-ba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Communication Studies B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/COMSTUD-BA) | Partial | The catalog lists 13 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Communication Studies B.A. · Digital Communication & Culture](https://www.baruch.cuny.edu/advisement/degree-maps/communication-digital-communication-and-culture/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Communication Studies B.A. · Intercultural & International Communication](https://www.baruch.cuny.edu/advisement/degree-maps/intercultural-communication-and-international-communication/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Communication Studies B.A. · Interpersonal & Group Communication](https://www.baruch.cuny.edu/advisement/degree-maps/communication-interpersonal-group-communication/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Communication Studies B.A. · Rhetoric and Public Advocacy](https://www.baruch.cuny.edu/advisement/degree-maps/communication-interpersocommunication-rhetoric-public-advocacy/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Computer Information Systems B.B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/CIS-BBA) | Partial | The catalog lists 12 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Computer Information Systems B.B.A. · Cybersecurity](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cis-cyber/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Computer Information Systems B.B.A. · Data Analytics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cis-data/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Computer Information Systems B.B.A. · General CIS](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cis-gen/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Computer Science B.S. · Applied Linguistics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscling-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Biology](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscbio-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Cyber Security](https://www.baruch.cuny.edu/advisement/degree-maps/computer-science-bs-cyber-security-career-infused-degree-map/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Environmental Science](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscenvsci-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Financial Mathematics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscfinmth-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · General CSC](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscgen-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Philosophy](https://www.baruch.cuny.edu/advisement/degree-maps/computer-science-bs-philosophy-track-career-infused-degree-map/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Physics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscphys-bs/) | Verified | See linked source discrepancies on the card. |
| [Computer Science B.S. · Psychology](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/cscpsy-bs/) | Verified | See linked source discrepancies on the card. |
| [CUNY Baccalaureate for Unique and Interdisciplinary Studies B.A.](https://weissman.baruch.cuny.edu/student-resources/declaring-a-liberal-arts-major/cuny-baccalaureate-for-unique-and-interdisciplinary-studies/) | Verified | Verified entry and degree sections. |
| [CUNY Baccalaureate for Unique and Interdisciplinary Studies B.S.](https://weissman.baruch.cuny.edu/student-resources/declaring-a-liberal-arts-major/cuny-baccalaureate-for-unique-and-interdisciplinary-studies/) | Verified | Verified entry and degree sections. |
| [Economics B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/eco-ba/) | Partial | The catalog lists 9 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Economics B.B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/eco-bba/) | Partial | The catalog lists 4 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Economics and Data Science B.B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/economics-and-data-science-bba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [English B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/ENG-BA) | Partial | The catalog lists 15 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [English B.A. · Literature Concentration](https://www.baruch.cuny.edu/advisement/degree-maps/english/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [English B.A. · Rhetoric, Writing & Linguistics Concentration](https://www.baruch.cuny.edu//advisement/degree-maps/english-ba-rhetoric-writing-linguistics-concentration/) | Partial | Confirm the current catalog’s full shared English major course list for this concentration. |
| [Entrepreneurship B.B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/ent-bba/) | Verified | Verified entry and degree sections. |
| [Environmental Science B.S.](https://www.baruch.cuny.edu/advisement/degree-maps/environmental-sciences-bs/) | Verified | See linked source discrepancies on the card. |
| [Environmental Studies B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/environmental-studies/) | Verified | See linked source discrepancies on the card. |
| [Finance B.B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/finance-bba-2/) | Verified | Verified entry and degree sections. |
| [Financial Mathematics B.S.](https://www.baruch.cuny.edu/advisement/degree-maps/financial-mathematics/) | Verified | See linked source discrepancies on the card. |
| [History B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/history/) | Partial | Some catalog course sets require confirmation. |
| [Industrial/Organizational Psychology B.B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/INDPSY-BBA) | Partial | The catalog lists 8 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [International Business B.B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/international-business-bba/) | Verified | Verified entry and degree sections. |
| [Journalism B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/JRN-BA) | Partial | The catalog lists 27 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Journalism & Creative Writing B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/journalism-ba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Liberal Arts – Ad Hoc B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/ADHOC-BA) | Verified | Verified entry and degree sections. |
| [Management B.B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/MGT-BBA) | Partial | The catalog lists 13 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Management B.B.A. · Human Resources Management](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/hrm-bba-2/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Management B.B.A. · Operations Management and Analytics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/management-operations-management-analytics-bba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Management B.B.A. · Operations Management and Consulting](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/operations-management-consulting-bba/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Management of Musical Enterprises B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/management-of-musical-enterprises-ba/) | Verified | Verified entry and degree sections. |
| [Marketing Management B.B.A. · Advertising and Marketing Comm.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/marketing-bba-advmkcom/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Marketing Management B.B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/MKT-BBA) | Partial | The catalog lists 15 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Marketing Management B.B.A. · Digital Marketing](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/marketing-bba-dig/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Marketing Management B.B.A. · General Marketing](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/marketing-bba-gen/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Marketing Management B.B.A. · International Marketing](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/marketing-bba-int/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Marketing Management B.B.A. · Marketing Analytics](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/marketing-bba-analytics/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |
| [Mathematics B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/mathematics-ba-2/) | Verified | See linked source discrepancies on the card. |
| [Music B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/music-ba/) | Partial | The catalog lists 18 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Philosophy B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/philosophy/) | Partial | The catalog lists 32 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Political Science B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/political-science/) | Partial | The catalog lists 44 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Psychology B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/psy-ba-2/) | Verified | Verified entry and degree sections. |
| [Psychology B.A. · Online degree completion](https://online.baruch.cuny.edu/bachelor-of-arts-in-psychology/) | Verified | See linked source discrepancies on the card. |
| [Public Affairs B.S.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/public-affairs-bs/) | Verified | See linked source discrepancies on the card. |
| [Public Affairs B.S. · Online degree completion](https://online.baruch.cuny.edu/bachelor-of-science-public-affairs/) | Verified | See linked source discrepancies on the card. |
| [Real Estate B.B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/finance-bba-duplicate-1/) | Partial | The catalog lists 6 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Sociology B.A.](https://baruch-undergraduate.catalog.cuny.edu/programs/SOC-BA) | Partial | The catalog lists 1 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Spanish B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/spanish/) | Partial | The catalog lists 37 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Statistics B.A.](https://www.baruch.cuny.edu/advisement/degree-maps/statistics-ba/) | Partial | The catalog lists 12 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Statistics and Quantitative Modeling B.B.A.](https://enrollmentmanagement.baruch.cuny.edu/undergraduate-advisement-orientation/degree-maps/statistics-and-quantitative-modeling/) | Partial | The catalog lists 10 course records whose titles or credits still need verification. Some catalog course sets require confirmation. |
| [Statistics and Quantitative Modeling B.B.A. · Data Science](https://www.baruch.cuny.edu/advisement/degree-maps/statistics-and-quantitative-modeling-bba-duplicate-1/) | Partial | The published degree map has planning courses. Confirm the complete current course list and alternatives for this option. |

</details>

### CUNY School of Professional Studies

Reviewed all 21 searchable catalog plans against the 2026–27 catalog and program admissions pages. **11 are fully verified, 9 are partial, and 1 are pending.** The cards distinguish transfer, Jump Start, and program-specific entry, including the four named dual Nursing partnerships. Business, Information Science, Psychology, and Applied Management and Entrepreneurship show their published track options in the degree sections. [SPS 2026–27 catalog](https://sps.catalog.cuny.edu/) · [Undergraduate programs currently advertised](https://sps.cuny.edu/academics/undergraduate) · [SPS transfer admissions](https://sps.cuny.edu/admissions/undergraduate-admission)

Communication and Media B.S. is in the live catalog. Its major courses and current entry route still need confirmation. The current applicant site lists Communication and Media B.A. The dual Nursing cards identify different partner-college and SPS GPA, exam, and progression requirements. The cards link to the relevant partner and SPS policies. [Communication and Media B.S. catalog](https://sps.catalog.cuny.edu/programs/CC-BS) · [SPS Nursing programs](https://sps.cuny.edu/academics/undergraduate)

<details>
<summary>SPS program-by-program verification</summary>

| Program | Status | Remaining work |
| --- | --- | --- |
| [Applied Management and Entrepreneurship B.P.S.](https://sps.catalog.cuny.edu/programs/AME-BPS) | Verified | Verified entry and degree sections. |
| [Business B.S.](https://sps.catalog.cuny.edu/programs/BUS-BS) | Verified | Verified entry and degree sections. |
| [Communication and Media B.A.](https://sps.catalog.cuny.edu/programs/CC-BA) | Partial | The current program catalog lists course records 1313781. The published course details still need verification. |
| [Communication and Media B.S.](https://sps.catalog.cuny.edu/programs/CC-BS) | Pending | The current catalog has a Communication and Media B.S. listing with general degree conditions. The candidate-facing page lists a B.A. Confirm whether the B.S. accepts applicants and obtain its major-specific courses. |
| [Disability Studies B.A.](https://sps.catalog.cuny.edu/programs/DSAB-BA) | Partial | The current program catalog lists course records 1243511, 1243551. The published course details still need verification. |
| [Health Information Management B.S.](https://sps.catalog.cuny.edu/programs/HIM-BS) | Partial | Confirm Summer-term admission availability. The published transfer GPA, credits, basic skills, and application materials are verified. See linked source discrepancies on the card. |
| [Health Services Administration B.S.](https://sps.catalog.cuny.edu/programs/HSA-BS) | Partial | Confirm how the program applies one- or two-credit INT 450 sections toward the 66-credit major minimum. The listed courses, choices and credit ranges are verified. See linked source discrepancies on the card. |
| [Human Relations B.A.](https://sps.catalog.cuny.edu/programs/HRL-BA) | Verified | Verified entry and degree sections. |
| [Information Science B.S.](https://sps.catalog.cuny.edu/programs/ISC-BS) | Verified | See linked source discrepancies on the card. |
| [Liberal Studies B.A.](https://sps.catalog.cuny.edu/programs/LIBS-BA) | Verified | Verified entry and degree sections. |
| [Nursing B.S. · Dual degree with Bronx Community College](https://sps.catalog.cuny.edu/programs/NBCC-BS) | Partial | Confirm the applicable entry and progression rules with the partner’s Nursing department using the linked sources. See linked source discrepancies on the card. |
| [Nursing B.S. · Dual degree with Borough of Manhattan Community College](https://sps.catalog.cuny.edu/programs/NBMC-BS) | Partial | Confirm the applicable entry and progression rules with the partner’s Nursing department using the linked sources. The SPS catalog allocates 30 major credits in its narrative. The named SPS courses total 33 credits. Confirm the applicable degree audit. See linked source discrepancies on the card. |
| [Nursing B.S. · Dual degree with LaGuardia Community College](https://sps.catalog.cuny.edu/programs/NLGA-BS) | Partial | Confirm the applicable entry and progression rules with the partner’s Nursing department using the linked sources. The SPS catalog allocates 27 major credits in its narrative. The named SPS courses total 24 credits. Confirm the applicable degree audit. See linked source discrepancies on the card. |
| [Nursing B.S. · Dual degree with Queensborough Community College](https://sps.catalog.cuny.edu/programs/NURQ-BS) | Partial | Confirm the applicable entry and progression rules with the partner’s Nursing department using the linked sources. Confirm whether the specific QCC agreement’s 30-credit SPS residency still applies. The current SPS program catalog states the college-wide 15-credit residency minimum. See linked source discrepancies on the card. |
| [Nursing Education B.S. / M.S.](https://sps.catalog.cuny.edu/programs/NURED-BSMS) | Verified | See linked source discrepancies on the card. |
| [Nursing Informatics B.S. / M.S.](https://sps.catalog.cuny.edu/programs/NURIF-BSMS) | Verified | See linked source discrepancies on the card. |
| [Nursing Organizational Leadership B.S. / M.S.](https://sps.catalog.cuny.edu/programs/NUROL-BSMS) | Verified | See linked source discrepancies on the card. |
| [Nursing RN B.S.](https://sps.catalog.cuny.edu/programs/NUR-BS) | Verified | Verified entry and degree sections. |
| [Psychology B.A.](https://sps.catalog.cuny.edu/programs/PSY-BA) | Verified | Verified entry and degree sections. |
| [Sociology B.A.](https://sps.catalog.cuny.edu/programs/SOC-BA) | Verified | Verified entry and degree sections. |
| [Youth Studies B.A.](https://sps.catalog.cuny.edu/programs/YS-BA) | Partial | Confirm which transfer-credit cap applies. The Youth Studies page lists up to 60 and the SPS admissions page lists a school-wide maximum of 105. See linked source discrepancies on the card. |

</details>

<details>
<summary>CCNY program-by-program verification</summary>

| Program | Plan | Status | Remaining work |
| --- | --- | --- | --- |
| Anthropology B.A. | [ANTH-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ANTH-BA) | Verified | Verified entry and degree sections. |
| Applied Mathematics B.S. | [MTHSAP-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/MTHSAP-BS) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 3 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Architecture B.Arch. | [ARCH-BARCH](https://ccny-undergraduate.catalog.cuny.edu/programs/ARCH-BARCH) | Verified | See the card for linked source discrepancies. |
| Architecture B.S. | [ARCH-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/ARCH-BS) | Verified | See the card for linked source discrepancies. |
| Area Studies: Asian - Latin American and Latino - Russian B.A. | [ASALARU-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ASALARU-BA) | Partial | Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Area Studies: Black-Puerto Rican-Jewish B.A. | [ASBPRJW-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ASBPRJW-BA) | Pending | The plan is listed in the current catalog. A current department curriculum and program-specific entry policy were not located. The current catalog program listing has no reviewable degree course requirements. This plan’s required courses still need confirmation. |
| Art B.A. | [ART-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ART-BA) | Partial | The catalog lists 5 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Art K-12 Teacher B.A. | [ARTK12U-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ARTK12U-BA) | Partial | The catalog lists 2 course records whose titles or credits still need verification. |
| Bilingual Childhood Education B.S.Ed. | [BCEJ-BSED](https://ccny-undergraduate.catalog.cuny.edu/programs/BCEJ-BSED) | Partial | The catalog lists 12 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Bilingual Childhood Education, Grades 1-6 B.S.Ed. | [BCEU-BSED](https://ccny-undergraduate.catalog.cuny.edu/programs/BCEU-BSED) | Partial | The catalog lists 90 course records whose titles or credits still need verification. |
| Biochemistry B.S. | [BIOCHM-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BIOCHM-BS) | Partial | The Biochemistry B.S. program-specific declaration criteria have not been confirmed. The catalog lists 1 course records whose titles or credits still need verification. |
| Biology B.S. | [BIOL-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BIOL-BS) | Verified | See the card for linked source discrepancies. |
| Biology B.S. / M.S. | [BIO4-BSMS](https://ccny-undergraduate.catalog.cuny.edu/programs/BIO4-BSMS) | Verified | See the card for linked source discrepancies. |
| Biology for Allied Health Professions B.A. | [BIOAHP-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/BIOAHP-BA) | Verified | See the card for linked source discrepancies. |
| Biology Teacher, Grades 7-12 B.S. | [BIOL712-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BIOL712-BS) | Partial | The catalog lists 1 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Biomedical Engineering B.E. | [BME-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/BME-BE) | Verified | See the card for linked source discrepancies. |
| Biomedical Science B.S. | [BMEDSCI-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BMEDSCI-BS) | Verified | See the card for linked source discrepancies. |
| Biomedical Science B.S. | [BMSC-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BMSC-BS) | Partial | The catalog lists 17 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Biotechnology B.S. | [BTBCC-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BTBCC-BS) | Partial | Confirm the current joint program’s precise transfer threshold and the upper-division degree checklist specific to the Bronx Community College pathway. The catalog lists 3 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Biotechnology B.S. | [BTECH-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/BTECH-BS) | Verified | See the card for linked source discrepancies. |
| Black Studies B.A. | [BLSTD-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/BLSTD-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. |
| Chemical Engineering B.E. | [CHEME-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CHEME-BE) | Verified | See the card for linked source discrepancies. |
| Chemical Engineering B.E. | [CHMEH-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CHMEH-BE) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| Chemistry B.S. | [CHEM-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/CHEM-BS) | Partial | The catalog lists 1 course records whose titles or credits still need verification. |
| Chemistry B.S. / M.S. | [CHEM4-BSMS](https://ccny-undergraduate.catalog.cuny.edu/programs/CHEM4-BSMS) | Partial | The catalog lists 2 course records whose titles or credits still need verification. |
| Chemistry Teacher, Grades 7-12 B.S. | [CHEM712-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/CHEM712-BS) | Partial | The catalog lists 1 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Childhood Education B.S.Ed. | [CEJ-BSED](https://ccny-undergraduate.catalog.cuny.edu/programs/CEJ-BSED) | Partial | The catalog lists 87 course records whose titles or credits still need verification. |
| Childhood Education B.S.Ed. | [CHLDU-BSED](https://ccny-undergraduate.catalog.cuny.edu/programs/CHLDU-BSED) | Partial | The catalog lists 83 course records whose titles or credits still need verification. |
| Civil Engineering B.E. | [CVLEH-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CVLEH-BE) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| Civil Engineering B.E. | [CVLEL-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CVLEL-BE) | Partial | Additional program-specific entry requirements or current applicant rules still need confirmation. Complete the degree course or catalog reconciliation shown on the card. |
| Civil Engineering B.E. | [CVLER-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CVLER-BE) | Verified | See the card for linked source discrepancies. |
| Communications B.A. | [COMM-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/COMM-BA) | Partial | The catalog lists 27 course records whose titles or credits still need verification. |
| Comparative Literature B.A. | [COMPLIT-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/COMPLIT-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. Some course sets or course lists in the catalog require confirmation. |
| Computer Engineering B.E. | [CMPEGR-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/CMPEGR-BE) | Verified | See the card for linked source discrepancies. |
| Computer Science B.S. | [CMPSC-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/CMPSC-BS) | Verified | See the card for linked source discrepancies. |
| Digital Game Development B.S. | [DIGGMDV-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/DIGGMDV-BS) | Partial | Additional program-specific entry requirements or current applicant rules still need confirmation. Complete the degree course or catalog reconciliation shown on the card. |
| Early Childhood Education B.S. | [ECEU-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/ECEU-BS) | Verified | See the card for linked source discrepancies. |
| Earth and Atmospheric Sciences B.A. | [ERTHATM-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ERTHATM-BA) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 10 course records whose titles or credits still need verification. |
| Earth and Atmospheric Sciences B.S. | [ERTHATM-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/ERTHATM-BS) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 10 course records whose titles or credits still need verification. |
| Earth Science Teacher, Grades 7-12 B.S. | [EAS712-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/EAS712-BS) | Partial | The catalog lists 1 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Earth Systems Science and Environmental Engineering B.E. | [ESENVE-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/ESENVE-BE) | Verified | See the card for linked source discrepancies. |
| Economics B.A. | [ECON-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ECON-BA) | Partial | The catalog lists 7 course records whose titles or credits still need verification. |
| Economics 4 - Year B.A. / M.A. | [ECON4-BAMA](https://ccny-undergraduate.catalog.cuny.edu/programs/ECON4-BAMA) | Partial | The catalog lists 33 course records whose titles or credits still need verification. |
| Electrical Engineering B.E. | [ELECE-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/ELECE-BE) | Verified | See the card for linked source discrepancies. |
| Electrical Engineering B.E. | [ELECEH-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/ELECEH-BE) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| Electrical Engineering B.E. | [ELECEL-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/ELECEL-BE) | Partial | Additional program-specific entry requirements or current applicant rules still need confirmation. Complete the degree course or catalog reconciliation shown on the card. |
| Electronic Design and Multimedia B.F.A. | [EDM-BFA](https://ccny-undergraduate.catalog.cuny.edu/programs/EDM-BFA) | Partial | The catalog lists 5 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| English B.A. | [ENGL-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ENGL-BA) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| English Teacher, Grades 7-12 B.A. | [ENGL712-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ENGL712-BA) | Partial | The current catalog program listing has no reviewable degree course requirements. This plan’s required courses still need confirmation. |
| Entrepreneurship B.B.A. | [ENTPNR-BBA](https://ccny-undergraduate.catalog.cuny.edu/programs/ENTPNR-BBA) | Partial | Confirm with Economics and Business whether this B.B.A. has additional entry requirements or its own declaration GPA. Confirm the current Entrepreneurship sequence and major residency credits with Economics and Business. Confirm the complete current list of electives, major residency credits, and worksheet discrepancies with Economics and Business. Complete the degree course or catalog reconciliation shown on the card. |
| Environmental and Earth Systems Science B.S. | [ENVESC-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/ENVESC-BS) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 5 course records whose titles or credits still need verification. |
| Film B.F.A. | [FILM-BFA](https://ccny-undergraduate.catalog.cuny.edu/programs/FILM-BFA) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| Finance B.B.A. | [FIN-BBA](https://ccny-undergraduate.catalog.cuny.edu/programs/FIN-BBA) | Partial | Confirm with Economics and Business whether this B.B.A. has additional entry requirements or its own declaration GPA. Confirm the current Finance curriculum sequence and major residency credits with Economics and Business. Confirm the complete current list of electives, major residency credits, and worksheet discrepancies with Economics and Business. Complete the degree course or catalog reconciliation shown on the card. |
| History B.A. | [HIST-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/HIST-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. The catalog lists 67 course records whose titles or credits still need verification. |
| History B.A. / M.A. | [HIST4-BAMA](https://ccny-undergraduate.catalog.cuny.edu/programs/HIST4-BAMA) | Partial | Some course sets or course lists in the catalog require confirmation. |
| Interdisciplinary Liberal Arts and Sciences (Worker Education) B.A. | [ILASCWE-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/ILASCWE-BA) | Verified | Verified entry and degree sections. |
| International and Global Studies B.A. | [INTLS-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/INTLS-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. The catalog lists 3 course records whose titles or credits still need verification. |
| Jazz Studies Instrumental B.Mus. | [JZSTDIN-BM](https://ccny-undergraduate.catalog.cuny.edu/programs/JZSTDIN-BM) | Partial | The catalog lists 10 course records whose titles or credits still need verification. |
| Jazz Studies (Vocal) B.Mus. | [JZSTDVO-BM](https://ccny-undergraduate.catalog.cuny.edu/programs/JZSTDVO-BM) | Partial | The catalog lists 10 course records whose titles or credits still need verification. |
| Jewish Studies B.A. | [JEWSTD-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/JEWSTD-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. The catalog lists 2 course records whose titles or credits still need verification. |
| Linguistics B.A. | [LINGSTC-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/LINGSTC-BA) | Pending | The plan is listed in the current catalog. A current department curriculum and program-specific entry policy were not located. The current catalog program listing has no reviewable degree course requirements. This plan’s required courses still need confirmation. |
| Management and Administration B.A. | [MGMTA-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/MGMTA-BA) | Partial | The catalog lists 8 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Mathematics B.A. | [MATHU-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/MATHU-BA) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 12 course records whose titles or credits still need verification. |
| Mathematics B.S. | [MATH-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/MATH-BS) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 12 course records whose titles or credits still need verification. |
| Mathematics Teacher, Grades 7-12 B.A. | [MTHE712-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/MTHE712-BA) | Partial | The catalog lists 4 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Mechanical Engineering B.E. | [MECHE-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/MECHE-BE) | Verified | See the card for linked source discrepancies. |
| Mechanical Engineering B.E. | [MEH-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/MEH-BE) | Partial | Complete the degree course or catalog reconciliation shown on the card. |
| Mechanical Engineering B.E. | [MEL-BE](https://ccny-undergraduate.catalog.cuny.edu/programs/MEL-BE) | Partial | Additional program-specific entry requirements or current applicant rules still need confirmation. Complete the degree course or catalog reconciliation shown on the card. |
| Philosophy B.A. | [PHIL-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/PHIL-BA) | Partial | A program-specific declaration threshold beyond the CLAS minimum was not confirmed. The catalog lists 1 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Physics B.S. | [PHYSCU-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/PHYSCU-BS) | Partial | The catalog lists 11 course records whose titles or credits still need verification. |
| Physics Teacher, Grades 7-12 B.S. | [PHYS712-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/PHYS712-BS) | Partial | The catalog lists 1 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Political Science B.A. | [PSC-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/PSC-BA) | Partial | A Political Science declaration threshold beyond the CLAS minimum was not confirmed. The catalog lists 30 course records whose titles or credits still need verification. |
| Popular Music Studies B.A. | [POPMUS-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/POPMUS-BA) | Partial | The catalog lists 2 course records whose titles or credits still need verification. |
| Psychology B.A. | [PSYCH-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/PSYCH-BA) | Partial | The catalog lists 2 course records whose titles or credits still need verification. |
| Psychology B.A. / M.A. | [PSY4-BAMA](https://ccny-undergraduate.catalog.cuny.edu/programs/PSY4-BAMA) | Partial | The catalog lists 7 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Psychology B.S. | [PSYU-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/PSYU-BS) | Partial | The catalog lists 3 course records whose titles or credits still need verification. |
| Romance Languages: French, Italian, Spanish B.A. | [LFRITSP-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/LFRITSP-BA) | Partial | The general declaration page does not establish a program-specific language placement or minimum GPA. The catalog lists 34 course records whose titles or credits still need verification. Some course sets or course lists in the catalog require confirmation. |
| Science Learning & Public Engagement B.S. | [SCILNPE-BS](https://ccny-undergraduate.catalog.cuny.edu/programs/SCILNPE-BS) | Partial | Confirm whether the program has any additional declaration thresholds outside the published school-wide rule. The catalog lists 8 course records whose titles or credits still need verification. |
| Social Justice and Urban Life B.A. | [SJURBLF-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/SJURBLF-BA) | Partial | The Center for Worker Education publishes division admissions information. A separate current-student declaration checklist for this major was not confirmed. Complete the degree course or catalog reconciliation shown on the card. |
| Social Studies Teacher, Grades 7-12 B.A. | [SST712-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/SST712-BA) | Partial | Some course sets or course lists in the catalog require confirmation. |
| Sociology B.A. | [SOC-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/SOC-BA) | Verified | Verified entry and degree sections. |
| Sociology B.A. / M.A. | [SOC4-BAMA](https://ccny-undergraduate.catalog.cuny.edu/programs/SOC4-BAMA) | Partial | The current catalog program listing has no reviewable degree course requirements. This plan’s required courses still need confirmation. Additional program-specific entry requirements or current applicant rules still need confirmation. |
| Sonic Arts B.Mus. | [SONCART-BM](https://ccny-undergraduate.catalog.cuny.edu/programs/SONCART-BM) | Partial | The catalog lists 14 course records whose titles or credits still need verification. |
| Spanish Teacher, Grades 7-12 B.A. | [LOESP-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/LOESP-BA) | Partial | The catalog lists 2 course records whose titles or credits still need verification. |
| Strategic Management B.B.A. | [STRMAN-BBA](https://ccny-undergraduate.catalog.cuny.edu/programs/STRMAN-BBA) | Partial | Confirm with Economics and Business whether this B.B.A. has additional entry requirements or its own declaration GPA. The 2026–2027 program catalog lists the major. Its current required-course list still needs verification. The current catalog program listing has no reviewable degree course requirements. This plan’s required courses still need confirmation. |
| Theatre B.A. | [THTR-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/THTR-BA) | Partial | The catalog lists 60 course records whose titles or credits still need verification. |
| Urban Studies and the Built Environment B.A. | [URBSTBE-BA](https://ccny-undergraduate.catalog.cuny.edu/programs/URBSTBE-BA) | Partial | The catalog lists 2 course records whose titles or credits still need verification. Additional program-specific entry requirements or current applicant rules still need confirmation. |

</details>

Update searchable plans in `cuny-major-directory.js` and verified evidence in `cuny-major-requirements.js` using the same college and program IDs. Macaulay links refer to the home-campus record. Student-facing translations use the existing table in `index.html`.

## Preview the AP Credit Checker

Open `index.html` in a browser and choose **Transfer credits → AP Credit Checker**. With the local server running, open the [AP Credit Checker](http://127.0.0.1:8000/#/transfer-credits/ap-credit-checker).

Try **Calculus AB** at **John Jay College of Criminal Justice** with a score of 3 for a verified award. Try **Precalculus**, score 5, at **New York City College of Technology** for an unverified result with an official policy link.

Choose **Compare NYC Colleges**, select an AP exam and score, and submit to compare colleges with verified rules for that exam. The comparison uses the same policy data as the single-college checker.

## Maintain the AP data

- `ap-school-directory.js` stores campus addresses, search aliases, campus sources, and sample NYSED undergraduate program codes where available. Reuse an institution ID across its locations and give each campus or distinct policy option a stable campus ID.
- The `apSources` map in `ap-school-directory.js` stores the official AP policy or college contact by directory ID. Add `policy` when an official policy is available or `contact` for a verified college office. These links support lookups with an unverified result.
- `ap-credit-policies.js` maps directory IDs and exam IDs to explicit score lists. Cite the school's official AP chart or catalog. Record the published course, elective credit, or placement and include the credit amount when published. Use the `placement` field when the policy lists a separate placement course alongside credit. Use `no-credit` only when the source confirms it for those scores.
- The directory starts with NYSED’s five NYC judicial districts. The Inventory of Registered Programs establishes undergraduate degree offerings, and current campus pages and Regents actions confirm addresses and changes such as closures and mergers. The list includes named campuses with in-person undergraduate semester programs. Gamla College has registered associate degrees and current enrollment was unavailable. [NYSED directory](https://www.nysed.gov/higher-education/higher-education-institutions-sector-and-judicial-district) · [Inventory of Registered Programs](https://www2.nysed.gov/heds/IRPSL1.html)
