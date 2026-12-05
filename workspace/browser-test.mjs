import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, mkdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, test } from 'node:test';

const playwright = await import(process.env.CREDITPATH_PLAYWRIGHT || 'playwright');
const browser = await playwright[process.env.CREDITPATH_BROWSER || 'chromium'].launch();
after(() => browser.close());
const output = await mkdtemp(join(tmpdir(), 'creditpath-navigation-'));
execFileSync(process.execPath, ['build.mjs', output]);
const { default: worker } = await import(pathToFileURL(join(output, 'index.mjs')));
const origin = 'http://creditpath.test';
const routes = [
  ['overview', '#/'], ['first-year', '#/start-college'], ['transfer', '#/transfer-credits'],
  ['plan', '#/semester-plan'], ['aid', '#/financial-aid'], ['finance', '#/cost-comparison'],
  ['scholarships', '#/scholarships'], ['loans', '#/loans-and-other-aid'], ['deadlines', '#/deadlines'],
  ['appeals', '#/sap-appeal-tracker'], ['email', '#/advisor-email-draft'], ['advisor', '#/ai-advisor'],
  ['resources', '#/resources'],
];

async function workspace(t, viewport = { width: 1250, height: 950 }, app = worker) {
  const context = await browser.newContext({ viewport });
  const errors = [], network = [];
  await context.route(/^https?:/, async route => {
    const request = route.request();
    if (!request.url().startsWith(origin + '/')) {
      network.push(request.url());
      return route.abort();
    }
    const response = await app.fetch(new Request(request.url()));
    await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers),
      body: Buffer.from(await response.arrayBuffer()) });
  });
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
  });
  return { context, page: await context.newPage() };
}

async function active(page, id) {
  await page.locator('#' + id + '-panel').waitFor();
  assert.equal(await page.locator('.workspace-nav [aria-current="page"]').count(), 1);
  assert.equal(await page.locator('#' + id + '-tab').getAttribute('aria-current'), 'page');
  const label = await page.locator('#' + id + '-tab span:last-child').textContent();
  assert.equal(await page.locator('#current-view-label').textContent(), label);
  assert.equal(await page.title(), 'CreditPath · ' + label);
}

test('all 13 routes open directly and survive refresh; stable links open in a second tab', async t => {
  const { context, page } = await workspace(t);
  for (const [id, hash] of routes) {
    await page.goto(origin + '/' + hash);
    await active(page, id);
    assert.equal(await page.locator('#' + id + '-tab').getAttribute('href'), hash);
    await page.reload();
    await active(page, id);
  }
  const newTab = context.waitForEvent('page');
  await page.locator('#deadlines-tab').evaluate(link => { link.target = '_blank'; });
  await page.locator('#deadlines-tab').click();
  const second = await newTab;
  await active(second, 'deadlines');
  await active(page, 'resources');
});

test('Back and Forward preserve routes, heading focus, scroll, and canonical aliases', async t => {
  const { page } = await workspace(t);
  await page.goto(origin + '/#/resources');
  await page.evaluate(() => scrollTo(0, 250));
  const y = await page.evaluate(() => scrollY);
  await page.locator('#transfer-tab').click();
  await active(page, 'transfer');
  assert.equal(await page.locator('#transfer-panel h2').evaluate(heading => heading === document.activeElement), true);
  const entries = await page.evaluate(() => history.length);
  await page.locator('#transfer-tab').click();
  assert.equal(await page.evaluate(() => history.length), entries);
  await page.goBack();
  await active(page, 'resources');
  assert.equal(await page.evaluate(() => scrollY), y);
  await page.goForward();
  await active(page, 'transfer');
  await page.goto(origin + '/#/loans');
  await active(page, 'loans');
  assert.equal(new URL(page.url()).hash, '#/loans-and-other-aid');
  await page.goto(origin + '/#/bad-route');
  await active(page, 'overview');
  assert.equal(new URL(page.url()).hash, '#/');
  await page.goto(origin + '/?example=transfer');
  await active(page, 'plan');
  assert.equal(new URL(page.url()).search, '?example=transfer');
});

test('mobile nav closes, restores focus on dismissal, and skip links keep the route', async t => {
  const { page } = await workspace(t, { width: 390, height: 844 });
  await page.goto(origin + '/#/financial-aid');
  const toggle = page.locator('#toggle-sidebar');
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(await toggle.evaluate(button => button === document.activeElement));
  await toggle.click();
  await page.locator('#advisor-tab').click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await active(page, 'advisor');
  await page.locator('.skip-link').press('Enter');
  assert.equal(new URL(page.url()).hash, '#/ai-advisor');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'planner');
});

test('localized finders resolve tasks and Advisor Show me follows a translated label', async t => {
  const { page } = await workspace(t);
  await page.goto(origin + '/#/resources');
  await page.locator('#tool-discovery > summary').click();
  for (const [language, query] of [
    ['en', 'upload my transcript'], ['es', 'subir expediente'], ['fr', 'importer un relevé'],
    ['zh', '上传成绩单'], ['vi', 'tải bảng điểm'], ['my', 'အမှတ်စာရင်း တင်'],
    ['ar', 'رفع كشف الدرجات'], ['de', 'zeugnis hochladen'],
  ]) {
    await page.locator('#hub-language').selectOption(language);
    await page.locator('#tool-search').fill(query);
    assert.equal(await page.locator('#tool-results a').first().getAttribute('href'), '#/transfer-credits', language);
  }
  for (const [query, route] of [
    ['calculate tuition', '#/cost-comparison'], ['check graduation requirements', '#/semester-plan'],
    ['find scholarships', '#/scholarships'], ['write an email to my college', '#/advisor-email-draft'],
    ['check application deadlines', '#/deadlines'], ['appeal my financial aid', '#/sap-appeal-tracker'],
    ['ask about transferring', '#/ai-advisor'], ['loan calculator', '#/loans-and-other-aid'],
  ]) {
    await page.locator('#tool-search').fill(query);
    assert.equal(await page.locator('#tool-results a').first().getAttribute('href'), route, query);
  }
  await page.locator('#tool-search').fill('xyzzy');
  assert.match(await page.locator('#tool-search-status').innerText(), /Keine Werkzeuge/);
  await page.locator('#advisor-tab').click();
  await page.locator('#chat-question').fill('Wo kann ich mein Zeugnis hochladen?');
  await page.locator('#chat-question').press('Enter');
  await page.getByRole('button', { name: /Zeig mir.*Dateien auswählen/ }).click();
  await active(page, 'transfer');
  assert.ok(await page.locator('#pick-course-files').evaluate(button => button === document.activeElement));
});

test('Arabic and German preserve routes, calculations, private edits, and transcript draft input', async t => {
  const { page } = await workspace(t, { width: 390, height: 844 });
  await page.goto(origin + '/#/loans-and-other-aid');
  await page.locator('#loan-principal').fill('1200');
  await page.locator('#loan-apr').fill('0');
  await page.locator('#loan-years').fill('1');
  await page.locator('#loan-form button[type="submit"]').click();
  assert.match(await page.locator('#loan-result').innerText(), /\$100/);
  await page.locator('#hub-language').selectOption('de');
  assert.match(await page.locator('#loan-result').innerText(), /Monatsrate/);
  assert.match(await page.locator('#loan-result').innerText(), /100,00/);
  await page.locator('#hub-language').selectOption('ar');
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  assert.equal(await page.locator('.workspace-frame').evaluate(node => getComputedStyle(node).direction), 'ltr');
  assert.match(await page.locator('#loan-result').innerText(), /القسط الشهري/);
  assert.equal(await page.locator('#loan-principal').inputValue(), '1200');
  await page.reload();
  await active(page, 'loans');
  assert.equal(await page.locator('#hub-language').inputValue(), 'ar');

  await page.goto(origin + '/#/advisor-email-draft');
  assert.match(await page.locator('#email-body').inputValue(), /مرحبًا/);
  await page.locator('#email-prompt').fill('In English: Can I graduate earlier?');
  await page.locator('#refresh-email').click();
  assert.match(await page.locator('#email-body').inputValue(), /Thank you/);
  await page.locator('#email-subject').fill('Edited private subject');
  await page.locator('#email-body').fill('مسودة خاصة');
  await page.locator('#hub-language').selectOption('de');
  assert.equal(await page.locator('#email-body').inputValue(), 'مسودة خاصة');
  assert.equal(await page.locator('#email-subject').inputValue(), 'Edited private subject');
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  assert.doesNotMatch(page.url(), /private|%D9/);

  await page.goto(origin + '/#/transfer-credits');
  await page.locator('#manual-course').click();
  await page.locator('#review-rows [data-course-edit="code"]').fill('MAT 301');
  await page.locator('#hub-language').selectOption('ar');
  assert.equal(await page.locator('#review-rows [data-course-edit="code"]').inputValue(), 'MAT 301');
  assert.equal(await page.locator('#review-rows [data-course-edit="code"]').evaluate(node => getComputedStyle(node).direction), 'ltr');
  assert.match(await page.locator('#course-review-title').innerText(), /مقرراتك/);
  for (const language of ['ar', 'de']) {
    await page.locator('#hub-language').selectOption(language);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), language);
  }
});

test('eight locales render reachable views, form labels, localized statuses and preserved official identifiers', async t => {
  const { page } = await workspace(t);
  await page.goto(origin + '/#/');
  for (const language of ['en', 'es', 'fr', 'zh', 'vi', 'my', 'ar', 'de']) {
    await page.locator('#hub-language').selectOption(language);
    for (const [id, hash] of routes) {
      await page.goto(origin + '/' + hash);
      await active(page, id);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      const untranslatedKeys = await page.locator('#' + id + '-panel [data-i18n]').evaluateAll(nodes =>
        nodes.filter(node => node.getClientRects().length && node.textContent.trim() === node.dataset.i18n)
          .map(node => node.dataset.i18n));
      assert.deepEqual(untranslatedKeys, [], language + ' ' + id);
    }
    await page.locator('#profile-button').click();
    await page.locator('#profile-name').fill('Bookmarked student');
    assert.ok(await page.locator('#profile-create-form [data-i18n="profileName"]').textContent());
    await page.keyboard.press('Escape');
    await page.goto(origin + '/#/transfer-credits');
    const uploading = page.waitForEvent('filechooser');
    await page.locator('#pick-course-files').click();
    await (await uploading).setFiles({ name: 'empty.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(0) });
    await page.waitForFunction(() => document.querySelector('#upload-zone').getAttribute('aria-busy') === 'false');
    const error = await page.locator('#import-feedback').innerText();
    const expected = await page.evaluate(() => t('transcriptEmpty').replace('{0}', '1'));
    assert.equal(error, expected, language);
    assert.equal(await page.locator('#current-college option[value="bmcc"]').getAttribute('value'), 'bmcc');
  }
});

test('aid edits survive language and view changes and affect the estimate only after saving', async t => {
  const { page } = await workspace(t);
  await page.goto(origin + '/#/financial-aid');
  const estimate = () => page.evaluate(() => financeContext().estimate.direct.net);
  const original = await estimate();
  assert.ok(original > 150);
  await page.locator('#aid-direct').fill('150');
  assert.equal(await estimate(), original);
  await page.locator('#hub-language').selectOption('es');
  assert.equal(await page.locator('#aid-direct').inputValue(), '150');
  await page.locator('#finance-tab').click();
  assert.equal(await estimate(), original);
  await page.locator('#aid-tab').click();
  assert.equal(await page.locator('#aid-direct').inputValue(), '150');
  await page.locator('#aid-budget-form button[type="submit"]').click();
  assert.equal(await estimate(), original - 150);
  await page.reload();
  assert.equal(await page.locator('#aid-direct').inputValue(), '150');
  assert.equal(await estimate(), original - 150);
});

test('plan export can be restored only after explicit confirmation', async t => {
  const { page } = await workspace(t);
  await page.goto(origin + '/#/financial-aid');
  const amount = page.locator('#aid-direct');
  const submitAid = page.locator('#aid-budget-form button[type="submit"]');
  await amount.fill('150');
  await submitAid.click();
  await page.locator('#plan-file-button').click();
  const exporting = page.waitForEvent('download');
  await page.locator('#export-plan').click();
  const backup = await readFile(await (await exporting).path());
  assert.equal(JSON.parse(backup).format, 'creditpath-plan');
  await page.locator('#plan-file-close').click();

  await amount.fill('300');
  await submitAid.click();
  await page.locator('#plan-file-button').click();
  await page.locator('#plan-file-input').setInputFiles({ name: 'plan.json', mimeType: 'application/json', buffer: backup });
  const importButton = page.locator('#plan-import-form button[type="submit"]');
  const decision = async accept => {
    const prompt = page.waitForEvent('dialog');
    const clicking = importButton.click();
    const dialog = await prompt;
    assert.match(dialog.message(), /replaces the saved plan/);
    if (accept) await dialog.accept();
    else await dialog.dismiss();
    await clicking;
  };
  await decision(false);
  assert.equal(await amount.inputValue(), '300');
  await decision(true);
  await page.waitForFunction(() => document.querySelector('#plan-file-feedback').textContent.includes('Plan imported'));
  await page.locator('#plan-file-close').click();
  assert.equal(await amount.inputValue(), '150');
});

test('hash bookmarks work with a plain static file server', async () => {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    const type = path === '/' ? 'text/html' : path.endsWith('.js') ? 'text/javascript'
      : path.endsWith('.webp') ? 'image/webp' : path.endsWith('.json') ? 'application/json' : '';
    if (!type || !/^\/[\w.\/-]*$/.test(path) || path.includes('..')) {
      response.writeHead(404).end();
      return;
    }
    try {
      const file = await readFile(new URL('..' + (path === '/' ? '/index.html' : path), import.meta.url));
      response.writeHead(200, { 'Content-Type': type }).end(file);
    } catch {
      response.writeHead(404).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const page = await browser.newPage();
  try {
    const local = 'http://127.0.0.1:' + server.address().port;
    await page.goto(local + '/#/advisor-email-draft');
    await active(page, 'email');
    await page.reload();
    await active(page, 'email');
    await page.locator('#plan-tab').click();
    await active(page, 'plan');
    assert.equal(new URL(page.url()).pathname, '/');
  } finally {
    await page.close();
    const closing = once(server, 'close');
    server.close();
    server.closeAllConnections();
    await closing;
  }
});

if (process.env.CREDITPATH_NAV_BEFORE) {
  test('English desktop and mobile preserve untouched view pixels', async t => {
    const { default: previous } = await import(pathToFileURL(process.env.CREDITPATH_NAV_BEFORE));
    const folder = '/tmp/creditpath-navigation-screenshots';
    await mkdir(folder, { recursive: true });
    for (const viewport of [{ width: 1250, height: 950 }, { width: 390, height: 844 }]) {
      const before = (await workspace(t, viewport, previous)).page;
      const after = (await workspace(t, viewport)).page;
      for (const [id, hash] of routes.filter(([id]) => ['overview', 'advisor', 'email', 'transfer', 'finance'].includes(id))) {
        const screenshots = [];
        for (const [label, page] of [['before', before], ['after', after]]) {
          await page.goto(origin + '/?visual=' + id + hash);
          await page.locator('#advisor-service-status').filter({ hasText: 'unavailable' }).waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready);
          screenshots.push(await page.screenshot({ animations: 'disabled', mask: [page.locator('#guided-next')],
            path: join(folder, id + '-' + viewport.width + '-' + label + '.png') }));
        }
        if (!screenshots[0].equals(screenshots[1])) {
          const diff = await after.evaluate(async sources => {
            const images = await Promise.all(sources.map(async base64 => {
              const image = new Image();
              image.src = 'data:image/png;base64,' + base64;
              await image.decode();
              const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
              const context = canvas.getContext('2d');
              context.drawImage(image, 0, 0);
              return context.getImageData(0, 0, image.width, image.height).data;
            }));
            let count = 0, max = 0;
            for (let offset = 0; offset < images[0].length; offset += 4) {
              let delta = 0;
              for (let channel = 0; channel < 4; channel++) delta = Math.max(delta, Math.abs(images[0][offset + channel] - images[1][offset + channel]));
              if (delta) count++;
              max = Math.max(max, delta);
            }
            return { count, max };
          }, screenshots.map(bytes => bytes.toString('base64')));
          assert.ok(diff.count <= 128 && diff.max <= 1, JSON.stringify({ id, viewport, diff }));
        }
      }
    }
  });
}
