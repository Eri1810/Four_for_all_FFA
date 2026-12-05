import { makePdf } from './fixture-pdf.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { after, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';

const playwright = await import(process.env.CREDITPATH_PLAYWRIGHT || 'playwright');
const browserName = process.env.CREDITPATH_BROWSER || 'chromium';
const browser = await playwright[browserName].launch();
const launcher = spawn(process.execPath, ['advisor/serve.mjs'], {
  env: { ...process.env, PORT: '0', OPENAI_API_KEY: '' }, stdio: ['ignore', 'pipe', 'pipe'],
});
const exit = once(launcher, 'exit');
after(async () => {
  await browser.close();
  launcher.kill('SIGTERM');
  await exit;
});
const origin = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('CreditPath local server did not start')), 10_000);
  let output = '';
  launcher.stdout.on('data', chunk => {
    output += chunk;
    const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
    if (match) { clearTimeout(timer); resolve(match[0]); }
  });
  launcher.once('exit', code => { clearTimeout(timer); reject(new Error('CreditPath exited with ' + code)); });
});
const path = name => fileURLToPath(new URL('samples/' + name, import.meta.url));
const expected = [
  ['ENG 101', 'English Composition', '3', 'A', 'completed'],
  ['MAT 301', 'Analytic Geometry and Calculus I', '4', 'B+', 'completed'],
  ['HIS 120', 'World History', '3', 'P', 'completed'],
  ['ACC 122', 'Accounting Principles I', '3', 'W', 'unsuccessful'],
  ['PHY 215', 'University Physics I', '4', 'F', 'unsuccessful'],
  ['CSC 101', 'Introduction to Computer Science', '3', '', 'in-progress'],
  ['CHE 201', 'General Chemistry I', '4', '', 'in-progress'],
  ['MAT 302', 'Calculus II', '', '', 'planned'],
  ['ACC 122', 'Accounting Principles I', '3', 'B', 'completed'],
  ['SPAN 205A', 'Spanish Conversation', '3', 'I', 'in-progress'],
];

async function workspace(t, viewport = { width: 1250, height: 950 }) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route(/^https?:/, route => {
    const request = route.request();
    if (!request.url().startsWith(origin + '/') || request.method() !== 'GET') {
      requests.push([request.method(), request.url()]);
      return route.abort();
    }
    return route.continue();
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
  });
  await page.goto(origin + '/#/transfer-credits');
  return page;
}

async function readRows(page) {
  await page.waitForFunction(() => document.querySelector('#upload-zone').getAttribute('aria-busy') === 'false');
  return page.locator('#review-rows .review-row').evaluateAll(rows => rows.map(row =>
    ['code', 'name', 'credits', 'grade', 'progress'].map(field => row.querySelector('[data-course-edit="' + field + '"]').value)));
}

async function choose(page, files) {
  const selecting = page.waitForEvent('filechooser');
  await page.locator('#pick-course-files').press('Enter');
  await (await selecting).setFiles(files);
  return readRows(page);
}

for (const [name, expectedRows, contentType] of [
  ['text-transcript.pdf', expected, 'application/pdf'],
  ['scanned-transcript.pdf', expected.slice(0, 4), 'application/pdf'],
  ['portal.png', expected.slice(0, 4), 'image/png'],
  ['degree-audit.pdf', [expected[0], expected[1], expected[5]], 'application/pdf'],
  ['mixed-transcript.pdf', [...expected.slice(5), ...expected.slice(0, 4)], 'application/pdf'],
  ['overlap.jpg', expected.slice(2, 5), 'image/jpeg'],
  ['overlap.webp', expected.slice(2, 5), 'image/webp'],
]) {
  test('real upload verifies course fields from ' + name, { timeout: 90_000 }, async t => {
    const page = await workspace(t);
    const response = await fetch(origin + '/transcript/samples/' + name);
    assert.equal(response.headers.get('content-type'), contentType);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(path(name)));
    const actual = await choose(page, path(name));
    const feedback = await page.locator('#import-feedback').innerText();
    const scan = name === 'scanned-transcript.pdf' || name === 'mixed-transcript.pdf';
    const calculus = actual.find(row => row[0] === 'MAT 301');
    if (browserName === 'webkit' && scan && calculus?.[3] === '') {
      // This renderer can make the plus sign look like a letter. Keep the field blank for review.
      assert.match(feedback, /missing or uncertain details/);
      assert.deepEqual(actual, expectedRows.map(row => row[0] === 'MAT 301' ? [...row.slice(0, 3), '', row[4]] : row));
    } else {
      assert.deepEqual(actual, expectedRows, feedback);
    }
  });
}

test('the browser loads the current transcript parser from the local bundle', async t => {
  const page = await workspace(t);
  const loading = page.waitForResponse(response => response.url() === origin + '/transcript/parser.js');
  await page.reload();
  const response = await loading;
  assert.equal(response.status(), 200);
  assert.equal(response.headers()['cache-control'], 'no-cache');
  assert.deepEqual(await response.body(), await readFile(new URL('parser.js', import.meta.url)));
  assert.equal(await page.evaluate(() => CreditPathTranscript.parse(
    'ENG 101 | English Composition | 3.00 | A', { normalizeCode: code => code }
  ).courses[0].grade), 'A');
});

test('all seven uploads preserve complete fields in both file orders and focus unconfirmed review', { timeout: 120_000 }, async t => {
  const names = ['text-transcript.pdf', 'scanned-transcript.pdf', 'portal.png', 'degree-audit.pdf',
    'mixed-transcript.pdf', 'overlap.jpg', 'overlap.webp'];
  const sort = rows => rows.map(row => JSON.stringify(row)).sort();
  for (const order of [names, [...names].reverse()]) {
    const page = await workspace(t);
    const actual = await choose(page, order.map(path));
    assert.deepEqual(sort(actual), sort(expected), await page.locator('#import-feedback').innerText());
    assert.match(await page.locator('#import-feedback').innerText(), /Matching rows skipped: 26/);
    assert.match(await page.locator('#import-feedback').innerText(), /More than one record/);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'course-review-title');
    assert.equal(await page.locator('#jump-course-review').isVisible(), true);
    assert.match(await page.locator('#transfer-review-summary').innerText(), /Add and review/);
    const heading = await page.locator('#course-review-title').boundingBox();
    assert.ok(heading && heading.y >= 0 && heading.y < 950);
  }
});

test('sample chooser and drag-and-drop run real OCR and preserve edits across overlapping uploads', { timeout: 90_000 }, async t => {
  const page = await workspace(t);
  await page.locator('#sample-screenshot').press('Enter');
  assert.equal(await page.locator('#transcript-samples').evaluate(dialog => dialog.open), true);
  await page.locator('#transcript-sample-set').selectOption('overlap');
  await page.locator('#transcript-sample-form button').click();
  assert.deepEqual(await readRows(page), expected.slice(0, 5));
  assert.match(await page.locator('#import-feedback').innerText(), /Matching rows skipped: 2/);

  await page.locator('[data-course-edit="name"]').first().fill('My corrected composition title');
  await page.locator('[data-course-edit="credits"]').first().fill('2.5');
  await page.locator('[data-course-edit="grade"]').first().selectOption('A-');
  await page.locator('[data-course-edit="progress"]').first().selectOption('in-progress');
  const bytes = [...await readFile(path('portal.png'))];
  await page.locator('#upload-zone').evaluate((zone, bytes) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes)], 'overlap screenshot.png', { type: 'image/png' }));
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
  }, bytes);
  const rows = await readRows(page);
  assert.deepEqual(rows[0], ['ENG 101', 'My corrected composition title', '2.5', 'A-', 'in-progress']);
  assert.equal(rows.length, 5);
  assert.match(await page.locator('#import-feedback').innerText(), /Matching rows skipped: 4/);
});

test('repeat attempts must be resolved before confirmation and reach plan, Advisor and email', { timeout: 90_000 }, async t => {
  const page = await workspace(t);
  assert.deepEqual(await choose(page, path('text-transcript.pdf')), expected, await page.locator('#import-feedback').innerText());
  await page.locator('#save-courses').click();
  assert.match(await page.locator('#transfer-review-summary').innerText(), /Add and review/);
  assert.match(await page.locator('#review-rows').innerText(), /Fall 2025.*More than one record/);
  await page.locator('#review-rows [data-remove-row]').nth(3).click();
  await page.locator('#save-courses').click();
  assert.match(await page.locator('#transfer-review-summary').innerText(), /9 reviewed courses/);
  await page.locator('#transfer-destination button[type="submit"]').click();
  await page.locator('#credit-matches').waitFor();
  assert.equal(await page.locator('#credit-matches [data-email-course="ACC 122"]').count(), 1);
  assert.match(await page.locator('#plan-summary .summary-lines').innerText(), /Already completed\s+13 cr/);
  const failing = page.locator('#credit-matches [data-email-course="PHY 215"]');
  assert.match(await failing.innerText(), /Not completed|Not eligible/);
  await page.locator('#advisor-tab').click();
  await page.locator('#chat-question').fill('How does ACC 122 count?');
  await page.locator('#chat-question').press('Enter');
  await page.waitForFunction(() => !document.querySelector('#chat-form button').disabled);
  assert.match(await page.locator('#chat-messages .message.advisor').last().innerText(), /ACC 122/);
  await page.locator('#email-tab').click();
  await page.locator('#email-prompt').fill('How does ACC 122 transfer?');
  await page.locator('#refresh-email').click();
  assert.match(await page.locator('#email-body').inputValue(), /ACC 122 Accounting Principles I \(3 credits, Completed/);
  await page.locator('#profile-button').click();
  await page.locator('#profile-name').fill('Independent profile');
  await page.locator('#profile-create-form button').click();
  await page.locator('#transfer-tab').click();
  assert.equal(await page.locator('#review-rows .review-row').count(), 0);
});

test('invalid files report distinct errors and preserve the good file in the batch', { timeout: 60_000 }, async t => {
  const page = await workspace(t);
  const rows = await choose(page, [
    { name: 'empty.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(0) },
    { name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('not an image') },
    { name: 'unsupported.txt', mimeType: 'text/plain', buffer: Buffer.from('ENG 101') },
    { name: 'too-large.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(20 * 1024 * 1024 + 1) },
    { name: 'corrupted.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nnot a PDF body') },
    { name: 'degree-audit.pdf', mimeType: 'application/pdf', buffer: await readFile(path('degree-audit.pdf')) },
  ]);
  assert.deepEqual(rows, [expected[0], expected[1], expected[5]]);
  assert.match(await page.locator('#import-feedback').innerText(),
    /File 1 is empty.*File 2 could not be read.*File 3 has an unsupported format.*File 4 exceeds the size limit.*File 5 could not be read/);
});

test('unreadable PDF pages report partial results and keep readable course rows', { timeout: 60_000 }, async t => {
  const page = await workspace(t);
  const partial = makePdf([['Fall 2025', 'ENG 101 English Composition 3.00 A'], []]);
  const rows = await choose(page, [{ name: 'fictional-partial.pdf', mimeType: 'application/pdf', buffer: partial }]);
  assert.deepEqual(rows, [expected[0]]);
  assert.match(await page.locator('#import-feedback').innerText(), /no readable course rows on pages 2/);
});

test('recognized institutions cannot silently cross the selected college workspace', async t => {
  const page = await workspace(t);
  const document = makePdf([['LaGuardia Community College', 'Fall 2025', 'ENG 101 English Composition 3.00 A']]);
  const file = { name: 'fictional-laguardia.pdf', mimeType: 'application/pdf', buffer: document };
  assert.deepEqual(await choose(page, [file]), []);
  assert.match(await page.locator('#import-feedback').innerText(), /named college differs/);
  await page.locator('#current-college').selectOption('lagcc');
  assert.deepEqual(await choose(page, [file]), [expected[0]]);
  await page.locator('#save-courses').click();
  await page.locator('#transfer-destination button[type="submit"]').click();
  await page.locator('#credit-matches').waitFor();
  assert.match(await page.locator('#plan-location').innerText(), /LaGuardia/);
  assert.match(await page.locator('#credit-matches').innerText(), /ENG 101/);
});

test('profile switches are blocked during import and reviewed rows stay isolated', async t => {
  const page = await workspace(t);
  let release, reached;
  const paused = new Promise(resolve => { release = resolve; });
  const entered = new Promise(resolve => { reached = resolve; });
  await page.route(origin + '/course-pdf.js', async route => {
    reached();
    await paused;
    await route.continue();
  });
  try {
    const chooser = page.waitForEvent('filechooser');
    await page.locator('#pick-course-files').click();
    await (await chooser).setFiles(path('text-transcript.pdf'));
    await entered;
    await page.locator('#profile-button').click();
    await page.locator('#profile-name').fill('Different student');
    await page.locator('#profile-create-form button').click();
    assert.match(await page.locator('#profile-status').innerText(), /Finish the transcript import/);
  } finally {
    release();
  }
  assert.deepEqual(await readRows(page), expected);
  await page.locator('#profile-close').click();
  await page.locator('#profile-button').click();
  await page.locator('#profile-name').fill('Other reviewer');
  await page.locator('#profile-create-form button').click();
  assert.deepEqual(await readRows(page), []);
  assert.equal(await page.locator('#import-feedback').innerText(), '');
  assert.deepEqual(await choose(page, path('degree-audit.pdf')), [expected[0], expected[1], expected[5]]);
});

if (process.env.CREDITPATH_TRANSCRIPT_BEFORE) {
  test('same-viewport screenshots preserve transfer, Advisor and email views', async t => {
    const { default: baseline } = await import(pathToFileURL(process.env.CREDITPATH_TRANSCRIPT_BEFORE));
    const folder = process.env.CREDITPATH_SCREENSHOTS || '/tmp/creditpath-transcript-screenshots';
    await mkdir(folder, { recursive: true });
    for (const viewport of [{ width: 1250, height: 950 }, { width: 390, height: 844 }]) {
      const before = await browser.newPage({ viewport });
      t.after(() => before.close());
      await before.route(origin + '/**', async route => {
        const response = await baseline.fetch(new Request(route.request().url()));
        await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers),
          body: Buffer.from(await response.arrayBuffer()) });
      });
      const after = await workspace(t, viewport);
      for (const view of ['transfer-credits', 'ai-advisor', 'advisor-email-draft']) {
        const images = [];
        for (const [label, page] of [['before', before], ['after', after]]) {
          await page.goto(origin + '/?visual=' + view + '#/' + view);
          await page.locator('.workspace-nav a[href="#/' + view + '"][aria-current="page"]').waitFor({ state: 'attached' });
          await page.locator('#advisor-service-status').filter({ hasText: 'unavailable' }).waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready);
          images.push(await page.screenshot({ path: join(folder, view + '-' + viewport.width + '-' + label + '.png'),
            animations: 'disabled' }));
        }
        if (!images[0].equals(images[1])) {
          const matches = await after.evaluate(async screenshots => {
            const pixels = async data => {
              const image = new Image();
              image.src = 'data:image/png;base64,' + data;
              await image.decode();
              const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
              const context = canvas.getContext('2d');
              context.drawImage(image, 0, 0);
              return context.getImageData(0, 0, image.width, image.height).data;
            };
            const [first, second] = await Promise.all(screenshots.map(pixels));
            if (first.length !== second.length) return false;
            // Some runs differ by one channel step on a few antialiased edges.
            let changedPixels = 0;
            for (let offset = 0; offset < first.length; offset += 4) {
              const delta = Math.max(...[0, 1, 2, 3].map(channel =>
                Math.abs(first[offset + channel] - second[offset + channel])));
              if (delta > 1) return false;
              if (delta && ++changedPixels > 128) return false;
            }
            return true;
          }, images.map(bytes => bytes.toString('base64')));
          assert.ok(matches, view + ' ' + viewport.width);
        }
      }
    }
  });
}
