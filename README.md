# Four_for_all_FFA
CreditPath is a multilingual college planning hub for NYC students. Explore CUNY programs, build a semester plan, see how transfer credits may count toward your degree, compare tuition and living costs, track financial aid and deadlines, and get guidance from an AI advisor.

## International Credential Evaluation

Run `node build.mjs` to bundle the Worker and `node --test tests/credential-evaluations.test.mjs` to check directory retrieval and caching with Node.js 24 or later. Apply `0001_credential_evaluation_cache.sql` to the existing `DB` binding for a durable cache across Worker instances.

The first directory request after each 24-hour window checks CUNY’s access policy and, when permitted, refreshes the undergraduate agency list. CUNY’s current robots.txt disallows general crawlers. The verified snapshot in `index.html` remains available on the site and when opening the HTML locally. The snapshot also records the official agency pages used for contact details and rush-service availability.
