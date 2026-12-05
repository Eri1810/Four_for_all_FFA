# CreditPath transcript import

Run `node advisor/serve.mjs` from the repository root with Node.js 22 or newer. The launcher builds a snapshot at startup. After editing the parser or sample files, restart the launcher so it serves the latest build. Opening a new tab or reloading a page does not rebuild an already running server. Open [Transfer Credits](http://127.0.0.1:8000/#/transfer-credits), choose the current college, and select **Choose files** or drop files into the upload zone. PDFs, PNG, JPG/JPEG, and WebP are supported. The importer reads up to 12 files in a batch, 20 MB per file, 20 pages per PDF, and 150 review rows per college. Images larger than 40 megapixels are rejected. Larger batches and PDFs report where processing stopped.

PDF.js reconstructs embedded text rows in page order and uses OCR on pages without usable course rows. The embedded Tesseract worker reads raster files and rendered PDF pages using English recognition data. The six site languages are available for controls and feedback. The OCR engine does not install the other five recognition languages. Unreadable pages are identified in the existing status area, and readable pages remain available for review. Older browsers may lack the worker, WebAssembly, or decompression features used by the readers.

Only reviewed academic fields are saved to the profile and selected college. Code, title, credits, grade, and progress use the existing editable controls. Recognized term and year, attempted and earned hours, and a clearly identified sending college can be retained as metadata. Specific grades such as withdrawals and failures remain unsuccessful. Incomplete grades remain in progress. A named institution that differs from the currently selected college produces a warning and must be imported under the correct college. Unknown fields stay blank or unknown. Exact duplicates are skipped. Compatible records can supply missing fields without overwriting reviewed edits. A sparse observation that matches more than one attempt cannot assign fields to either attempt. Conflicting attempts appear separately in the review and must be resolved before saving so the transfer engine evaluates one attempt per course code.

Uploaded files, decoded pages, and raw OCR text stay in the browser. A successful import populates the review only. **Use these courses** saves the student's reviewed list, and **Build transfer plan** applies the existing credit rules. Quota and connected-AI settings have no bearing on the import.

## Public demo

Use **Try a sample screenshot** to open the sample chooser. Each option passes the actual file through the same reader as an uploaded document. The standalone files in [samples](samples/) are also available through **Choose files**. Every sample is fictional and marked accordingly. Chromium recovered all expected fixture fields in testing. Playwright WebKit recovered every expected course row and left the MAT 301 B+ grade blank on the scanned PDF page, with a review message. This also affects that page in the mixed PDF. Use a fresh demo profile or clear review rows before comparing counts from separate samples.

| Sample | Expected course rows |
| --- | --- |
| [Text PDF](samples/text-transcript.pdf) | 10 across two semesters. ACC 122 appears twice with W and B. |
| [Scanned PDF](samples/scanned-transcript.pdf) | 4. ENG 101, MAT 301, HIS 120, and withdrawn ACC 122. |
| [Portal PNG](samples/portal.png) | Same four rows as the scan. |
| [Degree audit PDF](samples/degree-audit.pdf) | 3. Completed ENG 101 and MAT 301, and in-progress CSC 101. Suggested courses are excluded. |
| Portal PNG and [overlap JPEG](samples/overlap.jpg) | 5 distinct rows across both files. Two repeats are skipped. PHY 215 is added as failed. |
| [Overlap WebP](samples/overlap.webp) | 3. HIS 120, withdrawn ACC 122, and failed PHY 215. |
| [Mixed PDF](samples/mixed-transcript.pdf) | 9 in page order, including both ACC 122 attempts. |

For a quick demonstration, choose **Text PDF transcript**, edit a course field, and remove the withdrawn ACC 122 attempt while retaining the completed attempt. Select **Use these courses**, choose a receiving college and major, and select **Build transfer plan**. To demonstrate the OCR path separately, choose **Scanned PDF transcript** in a fresh profile.

## Verification commands

```sh
node --test advisor/test.mjs transcript/test.mjs
node build.mjs
node --test advisor/browser-test.mjs transcript/browser-test.mjs
CREDITPATH_BROWSER=webkit node --test transcript/browser-test.mjs
```

The browser tests need Playwright and its Chromium or WebKit browser installed. They launch the documented local server, verify the browser-loaded parser, and compare visible course fields against the fixture expectations for individual documents and the seven-file batch in both orders. Set `CREDITPATH_TRANSCRIPT_BEFORE` to an absolute path to the previous bundled Worker to enable desktop and mobile screenshot comparisons. The fixture generator can be rerun with `node transcript/make-samples.mjs` after installing Chromium.

## Expected fields for extraction checks

The browser tests compare the editable code, title, credits, grade, and status for every row. The table lists the text PDF in page order. The scanned PDF and portal PNG contain the first four rows. The JPEG and WebP each contain rows 3–5. The degree audit contains rows 1, 2, and 6, and lists other codes only as unmet requirements. The mixed PDF contains rows 6–10 followed by rows 1–4. The seven-file batch should resolve to these same ten records regardless of file order.

| Code | Title | Credits | Grade | Status |
| --- | --- | ---: | --- | --- |
| ENG 101 | English Composition | 3 | A | Completed |
| MAT 301 | Analytic Geometry and Calculus I | 4 | B+ | Completed |
| HIS 120 | World History | 3 | P | Completed |
| ACC 122 | Accounting Principles I | 3 | W | Not completed |
| PHY 215 | University Physics I | 4 | F | Not completed |
| CSC 101 | Introduction to Computer Science | 3 | — | In progress |
| CHE 201 | General Chemistry I | 4 | — | In progress |
| MAT 302 | Calculus II | — | — | Planned |
| ACC 122 | Accounting Principles I | 3 | B | Completed |
| SPAN 205A | Spanish Conversation | 3 | I | In progress |
