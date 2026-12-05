import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { promisify } from 'node:util';
import './copy.js';
import './router.js';
import '../advisor/knowledge.js';
import '../advisor/privacy.js';
import '../advisor/email.js';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root));
const html = (await read('index.html')).toString();

test('all referenced interface keys have Arabic and German copy', () => {
  const keys = [...html.matchAll(/data-i18n="([\w-]+)"|\bt\('([\w-]+)'\)/g)].map(match => match[1] ?? match[2]);
  for (const key of new Set(keys)) {
    for (const locale of ['ar', 'de']) assert.ok(CreditPathCopy.get('hub', key, locale), locale + ' ' + key);
  }
});

test('canonical routes preserve the redesigned application view and legacy bookmarks', () => {
  const routes = new Map([
    ['#/', 'overview'], ['#/apply', 'apply'], ['#/loans-and-other-aid', 'loans'],
    ['#/transfer-credits/ap-credit-checker', 'ap-credit'], ['#/start-college/major-requirements', 'major-requirements'],
  ]);
  for (const [hash, fallback, view, canonical] of [
    ['#/home', 'apply', 'overview', '#/'],
    ['#/loans', 'apply', 'loans', '#/loans-and-other-aid'],
    ['#/ap-credit-checker', 'overview', 'ap-credit', '#/transfer-credits/ap-credit-checker'],
    ['#/start-college/major-requirements', 'overview', 'major-requirements', '#/start-college/major-requirements'],
    ['#/apply', 'overview', 'apply', '#/apply'],
    ['#/invalid', 'apply', 'apply', '#/apply'],
  ]) assert.deepEqual(CreditPathRouter.resolve(hash, routes, fallback), { view, canonical });
});

test('the historical directory grounds Advisor follow-ups and email topics', async () => {
  const directory = CreditPathKnowledge.makeDirectory(JSON.parse(await read('advisor/institutions.json')));
  assert.equal(directory.length, 405);
  const result = CreditPathKnowledge.retrieve('Can I transfer from BMCC to Columbia?', [], directory);
  assert.ok(CreditPathKnowledge.localAnswer(result, 'en').sources.includes('cpColumbia'));
  assert.equal(CreditPathEmail.request('Can I take this course online? auf Deutsch', 'en').language, 'de');
  assert.ok(CreditPathEmail.words(CreditPathEmail.topic('Can I take this course online?'), 'en').question.match(/online/i));
});

test('the generated Worker serves the new assets and validates consent before paid requests', async () => {
  await promisify(execFile)(process.execPath, [new URL('build.mjs', root).pathname]);
  const { default: worker } = await import('../dist/server/index.js');
  const origin = 'https://creditpath.test';
  for (const [file, mime] of [
    ['campus-library.webp', 'image/webp'], ['course-pdf.js', 'text/javascript'],
    ['workspace/router.js', 'text/javascript'], ['advisor/institutions.json', 'application/json'],
    ['transcript/parser.js', 'text/javascript'], ['transcript/samples/mixed-transcript.pdf', 'application/pdf'],
    ['ap-school-directory.js', 'text/javascript'], ['ap-credit-policies.js', 'text/javascript'],
    ['ap-credit-checker.js', 'text/javascript'], ['cuny-major-directory.js', 'text/javascript'],
    ['cuny-major-requirements.js', 'text/javascript'], ['major-requirements.js', 'text/javascript'],
  ]) {
    const response = await worker.fetch(new Request(origin + '/' + file));
    assert.equal(response.status, 200);
    assert.ok(response.headers.get('content-type').startsWith(mime));
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await read(file));
  }

  let reservations = 0;
  const env = { OPENAI_API_KEY: 'sk-test-placeholder-only', DB: {
    prepare() { return { bind() { return { first() { reservations++; return { request_count: 1 }; } }; } }; },
  } };
  const ask = (body, source = origin) => worker.fetch(new Request(origin + '/api/advisor', {
    method: 'POST',
    headers: { Origin: source, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }), env);
  const body = { question: 'My contact is learner@example.org. Can I transfer?', facts: { route: 'BMCC', program: 'Business' }, language: 'de' };
  assert.equal((await ask(body)).status, 403);
  assert.equal((await ask({ ...body, consent: true }, 'https://other.test')).status, 403);
  assert.equal(reservations, 0);

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const message = JSON.parse(options.body);
      assert.match(message.instructions, /German/);
      assert.equal(message.store, false);
      assert.match(JSON.parse(message.input).question, /\[redacted\]/);
      assert.ok(!message.input.includes('learner@example.org'));
      return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: 'Mock reply' }] }] });
    };
    const result = await ask({ ...body, consent: true });
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { reply: 'Mock reply' });
    assert.equal(reservations, 1);
    globalThis.fetch = async (_url, options) => {
      const { input } = JSON.parse(options.body);
      assert.deepEqual(Object.keys(JSON.parse(input)), ['question']);
      assert.ok(!input.includes('learner@example.org') && !input.includes('BMCC'));
      return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text',
        text: 'Could you confirm whether I can take the course online?' }] }] });
    };
    const topic = CreditPathEmail.topic('Can I take this course online?');
    const email = await ask({ ...body, task: 'email', consent: true, topic });
    assert.equal(email.status, 200);
    assert.match((await email.json()).reply, /online/);
    assert.equal(reservations, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
