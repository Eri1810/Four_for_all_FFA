import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { after, test } from 'node:test';

const { chromium } = await import(process.env.CREDITPATH_PLAYWRIGHT || 'playwright');
const output = await mkdtemp(join(tmpdir(), 'creditpath-browser-'));
execFileSync(process.execPath, ['build.mjs', output]);
const { default: worker } = await import(pathToFileURL(join(output, 'index.mjs')));
const browser = await chromium.launch();
after(() => browser.close());
const origin = 'http://creditpath.test';

async function workspace(t, viewport, { connected = false, app = worker, sample = '' } = {}) {
  const page = await browser.newPage({ viewport });
  const issues = [];
  const posts = [];
  const unexpectedRequests = [];
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    if (connected && message.location().url === origin + '/api/advisor' && /\b502\b/.test(message.text())) return;
    issues.push(message.text());
  });
  await page.route('**/*', async route => {
    const request = route.request();
    const url = request.url();
    if (!url.startsWith(origin + '/')) {
      unexpectedRequests.push(url);
      return route.abort();
    }
    if (connected && url === origin + '/api/advisor') {
      if (request.method() === 'GET') return route.fulfill({ json: { available: true } });
      const payload = request.postDataJSON();
      posts.push(payload);
      if (payload.task === 'email') return route.fulfill({ json: { reply: payload.topic === 'online'
        ? 'Could you let me know whether an online section would count?' : '<img src=x>?' } });
      if (/service error/.test(payload.question)) return route.fulfill({ status: 502, json: { error: 'Unavailable' } });
      return route.fulfill({ json: {
        reply: 'Mocked connected answer <img id="unsafe-advisor-image" src=x onerror="alert(1)">',
        actions: ['profile-create', 'delete-plan'], sources: ['cpCuny', 'unknown'],
      } });
    }
    const response = await app.fetch(new Request(url));
    await route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers),
      body: Buffer.from(await response.arrayBuffer()) });
  });
  await page.goto(origin + '/' + (sample ? '?example=' + sample : '') + '#/ai-advisor');
  await page.locator('#chat-question').waitFor();
  t.after(async () => {
    await page.close();
    assert.deepEqual(issues, []);
    assert.deepEqual(unexpectedRequests, []);
  });
  return { page, posts };
}

async function ask(page, question) {
  await page.locator('#chat-question').fill(question);
  await page.locator('#chat-question').press('Enter');
  await page.locator('#chat-form button').filter({ visible: true }).waitFor();
  await page.waitForFunction(() => !document.querySelector('#chat-form button').disabled);
  return page.locator('#chat-messages .message.advisor').last();
}

test('real controls and local aid answers on desktop', async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 });
  for (const [question, expected] of [
    ['How do I reset my current plan?', /no single reset control/],
    ['How do I add another university?', /Target college/],
    ['How do I change my major?', /Target major|Starting program/],
    ['How do I upload my transcript?', /Choose files/],
    ['How do I add a course manually?', /Add a course manually/],
    ['How do I export my academic plan?', /Export plan/],
    ['How do I create another profile?', /Create profile/],
    ['How do I change my transfer destination?', /Target college/],
    ['How do I start another conversation?', /New conversation/],
    ['What is FAFSA?', /federal student aid/],
    ['What is TAP?', /New York’s tuition grant/],
    ['How can I check my FAFSA status?', /StudentAid.gov/],
    ['What is a SAP appeal?', /Satisfactory Academic Progress/],
    ['How can I compare the costs of two academic pathways?', /Estimate what you would pay/],
  ]) {
    assert.match(await (await ask(page, question)).innerText(), expected, question);
  }
  const reset = await ask(page, 'Delete my plan');
  await reset.getByRole('button', { name: /Show me.*Create profile/ }).click();
  assert.equal(await page.locator('#profile-dialog').evaluate(dialog => dialog.open), true);
  assert.equal(await page.locator('#profile-name').inputValue(), '');
  assert.equal(await page.locator('#profile-list option').count(), 1);
  await page.locator('#profile-close').click();
  const exportAnswer = await ask(page, 'How do I export my plan?');
  await exportAnswer.getByRole('button', { name: /Show me.*Export plan/ }).click();
  assert.equal(await page.locator('#plan-file-dialog').evaluate(dialog => dialog.open), true);
  await page.locator('#plan-file-close').click();
});

test('mobile registry follows moved and renamed controls and observes feature availability', async t => {
  const { page } = await workspace(t, { width: 390, height: 844 });
  await page.evaluate(() => {
    const upload = document.querySelector('#pick-course-files');
    document.querySelector('#finance-panel').prepend(upload);
    upload.textContent = 'Browse transcript';
    const tabs = document.querySelector('[data-tab="transfer"]').parentElement;
    tabs.prepend(document.querySelector('[data-tab="transfer"]'));
    CreditPathNavigation.register({
      id: 'custom-faq', selector: '#resources-panel h2', page: 'resources',
      intent: /new registry demonstration/, describe: ({ name }) => 'Open ' + name,
    });
    CreditPathNavigation.register({
      id: 'broken-feature', selector: '#[', intent: /broken registry demonstration/, describe: () => 'Unavailable',
    });
  });
  const moved = await ask(page, 'Where is Browse transcript?');
  await moved.getByRole('button', { name: /Show me.*Browse transcript/ }).click();
  assert.match(page.url(), /cost-comparison$/);
  assert.ok(await page.locator('#pick-course-files').evaluate(button => button.classList.contains('advisor-highlight')));
  await page.goto(origin + '/#/ai-advisor');
  await page.locator('#pick-course-files').evaluate(button => { button.disabled = true; });
  assert.match(await (await ask(page, 'How do I upload my transcript?')).innerText(), /unavailable/);
  assert.match(await (await ask(page, 'new registry demonstration')).innerText(), /Show me/);
  assert.match(await (await ask(page, 'broken registry demonstration')).innerText(), /unavailable/);
  await page.locator('#hub-language').selectOption('es');
  const spanish = await ask(page, '¿Cómo crear otro perfil?');
  assert.match(await spanish.innerText(), /Crear perfil/);
});

test('opt-in connected answers, safe rendering, failure recovery, and thread and profile isolation', async t => {
  const { page, posts } = await workspace(t, { width: 1250, height: 950 }, { connected: true });
  await page.locator('#use-live-advisor').check();
  assert.match(await (await ask(page, 'How do I upload my transcript?')).innerText(), /Built-in guide/);
  assert.equal(posts.length, 0);
  const first = await ask(page, 'Can I transfer from BMCC to Columbia?');
  assert.match(await first.innerText(), /Connected AI/);
  assert.equal(posts[0].consent, true);
  assert.equal(await page.locator('#unsafe-advisor-image').count(), 0);
  assert.equal(await first.getByRole('button', { name: /Show me/ }).count(), 0);
  await ask(page, 'What about engineering?');
  assert.deepEqual(posts[1].history, ['Can I transfer from BMCC to Columbia?']);
  assert.match(await (await ask(page, 'What is FAFSA service error?')).innerText(), /connected AI unavailable/);
  assert.equal(await page.getByRole('button', { name: 'Retry' }).count(), 1);
  await page.locator('#chat-new').click();
  await ask(page, 'What is TAP?');
  assert.deepEqual(posts.at(-1).history, []);
  await ask(page, 'Does FAFSA use my SSN: 123-45-6789?');
  assert.doesNotMatch(posts.at(-1).question, /123-45-6789/);
  await page.locator('#profile-button').click();
  await page.locator('#profile-name').fill('Other Student');
  await page.locator('#profile-create-form button').click();
  assert.equal(await page.locator('#use-live-advisor').isChecked(), false);
  await page.locator('#use-live-advisor').check();
  await ask(page, 'What is FAFSA?');
  assert.deepEqual(posts.at(-1).history, []);
});

test('manual course review, transfer plan, aid checklist, and repayment still work', async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 });
  await page.locator('#transfer-tab').click();
  await page.locator('#current-college').selectOption('bmcc');
  await page.locator('#manual-course').click();
  await page.locator('[data-course-edit="code"]').first().fill('ENG 101');
  await page.locator('[data-course-edit="credits"]').first().fill('3');
  await page.locator('#save-courses').click();
  assert.match(await page.locator('#transfer-review-summary').innerText(), /1 reviewed course/);
  await page.locator('#transfer-destination button[type="submit"]').click();
  await page.locator('#plan-panel').waitFor();
  assert.match(await page.locator('#plan-panel').innerText(), /ENG 101/);
  await page.locator('#finance-tab').click();
  assert.ok((await page.locator('#finance-scenarios').innerText()).length > 20);
  await page.locator('#aid-tab').click();
  assert.ok(await page.locator('#aid-checklist input[type="checkbox"]').count());
  await page.locator('#loans-tab').click();
  await page.locator('#loan-principal').fill('1200');
  await page.locator('#loan-apr').fill('0');
  await page.locator('#loan-years').fill('1');
  await page.locator('#loan-form button[type="submit"]').click();
  assert.match(await page.locator('#loan-result').innerText(), /\$100\.00/);
  await page.locator('#advisor-tab').click();
  assert.match(await (await ask(page, 'How does ENG 101 count?')).innerText(), /ENG 101/);
});

test('no suggestion container and all six original questions are still answerable', async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 });
  assert.equal(await page.locator('#chat-prompts, [data-advisor-prompt]').count(), 0);
  assert.equal(await page.locator('#chat-question').getAttribute('placeholder'), 'Ask me anything about your college journey...');
  assert.match(await page.locator('#chat-messages').innerText(), /Hi! I'm your CreditPath Academic Advisor/);
  for (const [question, expected] of [
    ['How does ACC 122 count?', /ACC 122/],
    ['What should I take next semester?', /term|credit|semester/i],
    ['What would my plan cost?', /estimate|tuition/i],
    ['What financial aid can I explore?', /FAFSA|financial aid/i],
    ['How do I check my FAFSA status?', /StudentAid.gov/],
    ['How do I prepare a SAP appeal?', /Satisfactory Academic Progress/],
  ]) {
    const reply = await ask(page, question);
    assert.match(await reply.innerText(), expected);
  }
  await ask(page, 'What is FAFSA?');
  const status = await ask(page, 'How do I check its status?');
  assert.match(await status.innerText(), /StudentAid.gov/);
  const source = status.getByRole('link', { name: 'FAFSA Submission Summary' });
  assert.equal(await source.getAttribute('href'), 'https://studentaid.gov/articles/fafsa-submission-summary/');
  assert.equal(await source.getAttribute('rel'), 'noopener noreferrer');
  const helpful = status.getByRole('button', { name: 'Helpful', exact: true });
  await helpful.click();
  assert.equal(await helpful.getAttribute('aria-pressed'), 'true');
  assert.match(await (await ask(page, 'Write a poem about the moon')).innerText(), /outside the scope/);
  assert.doesNotMatch(await page.locator('#chat-messages').innerText(), /Hi! I'm/);
  await page.locator('#chat-new').click();
  assert.match(await page.locator('#chat-messages').innerText(), /Hi! I'm/);
  await page.locator('#chat-thread').selectOption('1');
  assert.match(await page.locator('#chat-messages').innerText(), /How do I prepare a SAP appeal/);
});

test('advisor greeting and placeholder are localized in all supported languages', async t => {
  const { page } = await workspace(t, { width: 390, height: 844 });
  const seen = new Set();
  for (const language of ['en', 'es', 'fr', 'zh', 'vi', 'my']) {
    await page.locator('#hub-language').selectOption(language);
    const greeting = await page.locator('#chat-messages').innerText();
    const placeholder = await page.locator('#chat-question').getAttribute('placeholder');
    assert.ok(greeting && placeholder);
    seen.add(greeting + placeholder);
  }
  assert.equal(seen.size, 6);
  await page.locator('#hub-language').selectOption('es');
  assert.match(await (await ask(page, '¿Cómo reviso el estado de mi FAFSA?')).innerText(), /Inicia sesión/);
  assert.match(await (await ask(page, '¿El IB da créditos universitarios?')).innerText(), /El IB puede darte créditos/);
});

function transcriptPdf() {
  const stream = 'BT /F1 22 Tf 42 710 Td (ENG 101 English Composition 3.00 A) Tj ET\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = pdf.length;
    pdf += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
    return offset;
  });
  const xref = pdf.length;
  pdf += 'xref\n0 6\n0000000000 65535 f \n';
  for (const offset of offsets) pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  return Buffer.from(pdf + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
}

test('real embedded PDF extraction and screenshot OCR populate transcript review', { timeout: 60_000 }, async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 });
  await page.locator('#transfer-tab').click();
  await page.locator('#current-college').selectOption('bmcc');
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 280;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 1200, 280);
    ctx.fillStyle = 'black';
    ctx.font = '46px sans-serif';
    ctx.fillText('MAT 150 Statistics 3.00 A', 55, 105);
    return canvas.toDataURL().split(',')[1];
  });
  await page.locator('#course-files').setInputFiles([
    { name: 'transcript.pdf', mimeType: 'application/pdf', buffer: transcriptPdf() },
    { name: 'screenshot.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') },
  ]);
  await page.locator('#course-review').waitFor({ timeout: 45_000 });
  assert.deepEqual(await page.locator('[data-course-edit="code"]').evaluateAll(inputs => inputs.map(input => input.value)),
    ['ENG 101', 'MAT 150']);
  await page.locator('#save-courses').click();
  assert.match(await page.locator('#transfer-review-summary').innerText(), /2 reviewed courses/);
});

test('local launcher stays running and serves advisor status with and without configuration', { timeout: 15_000 }, async () => {
  for (const configured of [false, true]) {
    const dbPath = join(output, 'local-quota.sqlite');
    const launcher = spawn(process.execPath, ['advisor/serve.mjs'], {
      env: { ...process.env, PORT: '0', OPENAI_API_KEY: configured ? 'sk-local-sqlite-test-no-provider' : '',
        CREDITPATH_ADVISOR_DB: dbPath },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const exit = once(launcher, 'exit');
    try {
      const origin = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Local server did not start')), 8000);
        let stdout = '';
        launcher.stdout.on('data', chunk => {
          stdout += chunk;
          const match = stdout.match(/listening at (http:\/\/127\.0\.0\.1:\d+)\//u);
          if (match) { clearTimeout(timeout); resolve(match[1]); }
        });
        launcher.once('exit', code => { clearTimeout(timeout); reject(new Error('Local launcher exited with ' + code)); });
      });
      assert.equal(launcher.exitCode, null);
      assert.equal((await fetch(origin)).status, 200);
      assert.deepEqual(await (await fetch(origin + '/api/advisor')).json(), { available: configured });
      if (configured) {
        const { DatabaseSync } = await import('node:sqlite');
        const database = new DatabaseSync(dbPath);
        try {
          database.exec("INSERT INTO advisor_daily_usage VALUES (date('now'), 50)");
        } finally {
          database.close();
        }
        const limited = await fetch(origin + '/api/advisor', {
          method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: 'What is FAFSA?', consent: true }),
        });
        assert.equal(limited.status, 429);
      }
    } finally {
      launcher.kill('SIGTERM');
      await exit;
    }
  }
});

async function assertHistoricalScreenshot(page, [first, second], label) {
  if (first.equals(second)) return;
  const diff = await page.evaluate(async screenshots => {
    const pixels = await Promise.all(screenshots.map(async base64 => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height).data;
    }));
    if (pixels[0].length !== pixels[1].length) return { dimensions: false };
    let count = 0, max = 0;
    for (let index = 0; index < pixels[0].length; index += 4) {
      let delta = 0;
      for (let channel = 0; channel < 4; channel++) {
        delta = Math.max(delta, Math.abs(pixels[0][index + channel] - pixels[1][index + channel]));
      }
      if (delta) count++;
      max = Math.max(max, delta);
    }
    return { count, max };
  }, [first, second].map(bytes => bytes.toString('base64')));
  assert.ok(diff.count <= 128 && diff.max <= 1, label + ' ' + JSON.stringify(diff));
}

if (process.env.CREDITPATH_VISUAL_BEFORE) {
  test('matching desktop and mobile screenshots preserve other sections and advisor styles', async t => {
    const baseline = await import(pathToFileURL(process.env.CREDITPATH_VISUAL_BEFORE));
    const screenshots = process.env.CREDITPATH_SCREENSHOTS || output;
    await mkdir(screenshots, { recursive: true });
    for (const viewport of [{ width: 1250, height: 950 }, { width: 390, height: 844 }]) {
      const before = (await workspace(t, viewport, { app: baseline.default })).page;
      const after = (await workspace(t, viewport)).page;
      for (const route of ['', 'transfer-credits', 'cost-comparison', 'ai-advisor']) {
        const files = [];
        for (const [label, page] of [['before', before], ['after', after]]) {
          await page.goto(origin + '/?visual=' + (route || 'home') + '#/' + route);
          await page.locator('#advisor-service-status').filter({ hasText: 'unavailable' }).waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready);
          files.push(await page.screenshot({
            path: join(screenshots, (route || 'home') + '-' + viewport.width + '-' + label + '.png'),
            animations: 'disabled', mask: [page.locator('#guided-next')],
          }));
        }
        if (route !== 'ai-advisor') await assertHistoricalScreenshot(after, files, route || 'home');
      }
      const properties = ['fontFamily', 'fontSize', 'fontWeight', 'color', 'backgroundColor',
        'padding', 'border', 'borderRadius', 'boxShadow', 'width', 'height', 'textAlign'];
      const styles = page => page.evaluate(props => ['#chat-form', '#chat-question', '#chat-form button',
        '#chat-messages', '#chat-messages .message', '#chat-new', '#chat-thread', '#advisor-context'].map(selector => {
        const style = getComputedStyle(document.querySelector(selector));
        return props.filter(prop => selector !== '#chat-messages .message' || prop !== 'height').map(prop => style[prop]);
      }), properties);
      assert.deepEqual(await styles(before), await styles(after));
      assert.equal(await before.locator('#chat-prompts button').count(), 6);
      assert.equal(await after.locator('#chat-prompts').count(), 0);
    }
  });
}

test('email uses research, selected courses, and a pending transfer result without changing its status', async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 });
  await page.locator('#transfer-tab').click();
  await page.locator('#current-college').selectOption('bmcc');
  for (const [code, name, credits, progress] of [
    ['MAT 301', 'Calculus I', '4', 'completed'],
    ['ABC 919', 'Independent study', '2', 'planned'],
  ]) {
    await page.locator('#manual-course').click();
    const row = page.locator('[data-course-edit="code"]').last();
    await row.fill(code);
    const index = await page.locator('[data-course-edit="code"]').count() - 1;
    await page.locator('[data-course-edit="name"]').nth(index).fill(name);
    await page.locator('[data-course-edit="credits"]').nth(index).fill(credits);
    await page.locator('[data-course-edit="progress"]').nth(index).selectOption(progress);
  }
  await page.locator('#save-courses').click();
  await page.locator('#transfer-destination button[type="submit"]').click();
  const summary = page.locator('#plan-summary .actions button');
  assert.deepEqual(await summary.evaluateAll(nodes => nodes.map(node => node.dataset.openTab)), ['finance', 'advisor', 'email']);

  const picks = page.locator('#course-list [data-course-field="selected"]:enabled');
  const picked = [];
  for (const checkbox of (await picks.all()).slice(0, 2)) {
    await checkbox.check();
    picked.push(await checkbox.evaluate(input => input.closest('.course').querySelector('.course-code').textContent.split(' · ')[0]));
  }
  assert.equal(picked.length, 2);
  await page.locator('#plan-email-action').click();
  const fromPlan = await page.locator('#email-body').inputValue();
  for (const code of picked) assert.ok(fromPlan.includes('• ' + code));
  await page.locator('#plan-tab').click();

  const pending = page.locator('#credit-matches [data-confirm-course="ABC 919"]');
  await pending.click();
  await page.locator('#email-prompt').waitFor();
  assert.match(await page.locator('#email-subject').inputValue(), /ABC 919/);
  const draft = await page.locator('#email-body').inputValue();
  assert.match(draft, /ABC 919 Independent study \(2 credits, Planned, Needs confirmation\)/);
  assert.match(draft, /Borough of Manhattan Community College/);
  assert.doesNotMatch(draft, /MAT 301|Grade/);
  await page.locator('#plan-tab').click();
  assert.equal(await pending.count(), 1);

  await page.locator('#advisor-tab').click();
  await ask(page, 'What is FAFSA?');
  const online = await ask(page, 'Will my online calculus course transfer?');
  await online.getByRole('button', { name: 'Draft advisor email' }).click();
  const contextual = await page.locator('#email-body').inputValue();
  assert.match(contextual, /online section|online coursework/i);
  assert.match(contextual, /MAT 301 Calculus I \(4 credits, Completed/);
  assert.doesNotMatch(contextual, /FAFSA|ABC 919/);

  await page.locator('#email-prompt').fill('Can I take MAT 301 and ABC 919 together?');
  await page.locator('#email-prompt').press('Enter');
  const multiple = await page.locator('#email-body').inputValue();
  assert.match(multiple, /MAT 301 Calculus I/);
  assert.match(multiple, /ABC 919 Independent study/);
  assert.match(multiple, /take MAT 301 and ABC 919 together/);
  assert.equal((multiple.match(/^• MAT 301/gm) ?? []).length, 1);
  await page.locator('#email-prompt').fill('Will BIO 999 transfer to Columbia?');
  await page.locator('#refresh-email').click();
  assert.match(await page.locator('#email-body').inputValue(), /Columbia University/);
  assert.match(await page.locator('#email-body').inputValue(), /• BIO 999/);
  assert.doesNotMatch(await page.locator('#email-body').inputValue(), /MAT 301|ABC 919/);
  assert.equal(await page.locator('#email-recipient').getAttribute('data-address'), '');
  assert.match(await page.locator('#email-aside a').getAttribute('href'), /columbia\.edu/);
});

test('email copy, mailto, rebuild confirmation and profile isolation preserve edited drafts', async t => {
  const { page } = await workspace(t, { width: 390, height: 844 });
  await page.goto(origin + '/#/advisor-email-draft');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: value => { window.copiedDraft = value; } } });
  });
  await page.locator('#email-subject').fill('My edited subject');
  await page.locator('#email-body').fill('My edited message.');
  await page.locator('#copy-email').click();
  assert.equal(await page.evaluate(() => window.copiedDraft), 'Subject: My edited subject\n\nMy edited message.');
  assert.match(await page.locator('#email-feedback').innerText(), /Draft copied/);
  const mail = new URL(await page.locator('#email-app').getAttribute('href'));
  assert.equal(mail.protocol, 'mailto:');
  assert.equal(mail.searchParams.get('subject'), 'My edited subject');
  assert.equal(mail.searchParams.get('body'), 'My edited message.');
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => { throw new Error('blocked'); };
    document.execCommand = () => false;
  });
  await page.locator('#copy-email').click();
  assert.match(await page.locator('#email-feedback').innerText(), /message and the subject/);
  assert.ok(await page.locator('#email-body').evaluate(node => node.selectionEnd > node.selectionStart));

  await page.goto(origin + '/#/ai-advisor');
  await page.goto(origin + '/#/advisor-email-draft');
  assert.equal(await page.locator('#email-body').inputValue(), 'My edited message.');
  await page.locator('#email-prompt').fill('Can I graduate earlier?');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#refresh-email').click();
  assert.equal(await page.locator('#email-body').inputValue(), 'My edited message.');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#refresh-email').click();
  assert.match(await page.locator('#email-subject').inputValue(), /Degree completion timeline/);
  await page.locator('#email-body').fill('A private edited draft.');
  await page.locator('#toggle-sidebar').click();
  await page.locator('#profile-button').click();
  await page.locator('#profile-name').fill('Second student');
  await page.locator('#profile-create-form button').click();
  await page.goto(origin + '/#/advisor-email-draft');
  assert.doesNotMatch(await page.locator('#email-body').inputValue(), /private edited draft/);
});

test('connected email uses a minimal payload and retains the local draft after invalid output', async t => {
  const { page, posts } = await workspace(t, { width: 1250, height: 950 }, { connected: true });
  await page.locator('#use-live-advisor').check();
  await page.goto(origin + '/#/advisor-email-draft');
  await page.locator('#email-prompt').fill('Can I take this course online?');
  await page.locator('#refresh-email').click();
  await page.waitForFunction(() => document.querySelector('#email-body').value.includes('whether an online section would count'));
  assert.deepEqual(posts.at(-1), { task: 'email', topic: 'online', language: 'en', consent: true });
  await page.locator('#email-prompt').fill('Financial aid after transferring; student ID: 12345678');
  await page.locator('#refresh-email').click();
  await page.waitForResponse(response => response.url().endsWith('/api/advisor') && response.request().method() === 'POST');
  assert.match(await page.locator('#email-body').inputValue(), /What financial aid can I apply for/);
  assert.doesNotMatch(await page.locator('#email-body').inputValue(), /12345678|<img/);
  assert.deepEqual(posts.at(-1), { task: 'email', topic: 'aid', language: 'en', consent: true });
});

test('email supports first-year advice, language overrides, and the existing flight quote', async t => {
  const { page } = await workspace(t, { width: 1250, height: 950 }, { sample: 'first-year' });
  await page.locator('#email-tab').click();
  await page.locator('#email-subject').waitFor();
  assert.match(await page.locator('#email-subject').inputValue(), /First-semester advising/);
  const subjects = new Set();
  for (const language of ['en', 'es', 'fr', 'zh', 'vi', 'my']) {
    await page.locator('#hub-language').selectOption(language);
    subjects.add(await page.locator('#email-subject').inputValue());
  }
  assert.equal(subjects.size, 6);
  await page.locator('#hub-language').selectOption('es');
  assert.match(await page.locator('#email-subject').inputValue(), /Asesoría para el primer semestre/);
  await page.getByLabel('¿Qué quieres preguntarle a tu asesor?').fill('Can I graduate earlier? in English');
  await page.locator('#refresh-email').click();
  assert.match(await page.locator('#email-subject').inputValue(), /Degree completion timeline/);
  assert.match(await page.locator('#email-body').inputValue(), /Thank you,/);

  const regular = (await workspace(t, { width: 1250, height: 950 })).page;
  await regular.locator('#transfer-tab').click();
  await regular.locator('#transfer-school').selectOption('vaughn');
  await regular.locator('#transfer-major').selectOption('pilot');
  await regular.locator('#transfer-destination button[type="submit"]').click();
  await regular.locator('#email-tab').click();
  await regular.locator('#email-purpose').selectOption('quote', { timeout: 3000 });
  assert.match(await regular.locator('#email-subject').inputValue(), /commercial pilot/);
  assert.equal(await regular.locator('#email-recipient').getAttribute('data-address'), 'info@heritageflightacademy.com');
  assert.equal(await regular.locator('#email-prompt').isVisible(), false);
});

if (process.env.CREDITPATH_EMAIL_VISUAL_BEFORE) {
  test('email keeps existing control styles and other views pixel-identical at both sizes', async t => {
    const baseline = await import(pathToFileURL(process.env.CREDITPATH_EMAIL_VISUAL_BEFORE));
    const screenshots = process.env.CREDITPATH_SCREENSHOTS || output;
    await mkdir(screenshots, { recursive: true });
    for (const viewport of [{ width: 1250, height: 950 }, { width: 390, height: 844 }]) {
      const before = (await workspace(t, viewport, { app: baseline.default })).page;
      const after = (await workspace(t, viewport)).page;
      for (const route of ['', 'transfer-credits', 'semester-plan', 'cost-comparison', 'ai-advisor', 'advisor-email-draft']) {
        const files = [];
        for (const [label, page] of [['before', before], ['after', after]]) {
          await page.goto(origin + '/?visual=' + (route || 'home') + '#/' + route);
          await page.locator('#advisor-service-status').filter({ hasText: 'unavailable' }).waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready);
          files.push(await page.screenshot({ path: join(screenshots, (route || 'home') + '-' + viewport.width + '-' + label + '.png'),
            animations: 'disabled', mask: [page.locator('#guided-next')] }));
        }
        if (route !== 'advisor-email-draft') await assertHistoricalScreenshot(after, files, route || 'home');
      }
      const styles = page => page.evaluate(() => ['#email-subject', '#email-body', '#copy-email', '#refresh-email', '#email-app', '#email-aside']
        .map(selector => {
          const style = getComputedStyle(document.querySelector(selector));
          return ['fontFamily', 'fontSize', 'fontWeight', 'color', 'backgroundColor', 'padding', 'border',
            'borderRadius', 'boxShadow', 'width', 'textAlign'].map(prop => style[prop]);
        }));
      assert.deepEqual(await styles(before), await styles(after));
    }
  });
}
