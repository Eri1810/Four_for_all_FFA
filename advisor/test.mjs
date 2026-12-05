import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { Script } from 'node:vm';
import './knowledge.js';
import './privacy.js';

const { makeDirectory, retrieve, localAnswer, records, sources } = CreditPathKnowledge;
const directory = makeDirectory(JSON.parse(await readFile(new URL('institutions.json', import.meta.url), 'utf8')));
const ask = (question, history = [], language = 'en') => localAnswer(retrieve(question, history, directory), language);
const output = await mkdtemp(join(tmpdir(), 'creditpath-tests-'));
execFileSync(process.execPath, ['build.mjs', output]);
const { default: worker } = await import(pathToFileURL(join(output, 'index.mjs')));
const origin = 'http://creditpath.test';
const post = (payload, headers = {}) => new Request(origin + '/api/advisor', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify({ consent: true, ...payload }),
});

test('build serves the advisor, directory and course readers and all inline scripts parse', async () => {
  const html = await (await worker.fetch(new Request(origin))).text();
  const scripts = Array.from(html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi));
  for (const [, attributes, code] of scripts) {
    if (!/\btype=/.test(attributes)) new Script(code);
  }
  for (const path of ['/advisor/navigation.js', '/advisor/privacy.js', '/advisor/knowledge.js',
    '/advisor/institutions.json', '/course-pdf.js', '/course-ocr.js', '/campus-library.webp',
    '/workspace/locale.js', '/workspace/copy.js', '/workspace/router.js', '/workspace/discovery.js']) {
    assert.equal((await worker.fetch(new Request(origin + path))).status, 200);
  }
});

test('IPEDS directory and policy coverage are distinct', () => {
  assert.ok(directory.length > 400);
  assert.equal(new Set(directory.map(school => school.id)).size, directory.length);
  const policies = records.filter(record => record.coverage === 'verified-policy');
  assert.equal(policies.length, 5);
  for (const record of policies) assert.ok(directory.some(school => school.id === record.institution));
  for (const { sourceIds } of records) for (const id of sourceIds) assert.equal(new URL(sources[id][1]).protocol, 'https:');
  assert.match(ask('What is the transfer policy at Pace University?').text, /federal directory/);
  assert.match(ask('Can I transfer to Example Mystery University?').text, /couldn’t identify/);
});

const academicCases = [
  ['Can I earn college credits in high school?', /Yes/],
  ['What is the difference between AP and dual enrollment?', /college transcript/],
  ['Can an IB exam earn credit at NYU?', /subject, level and score/],
  ['Can I transfer from CUNY to SUNY?', /destination campus/],
  ['What is the difference between AS and AAS?', /AAS/],
  ['Should I finish my associate degree before transferring?', /degree maps/],
  ['What is an articulation agreement?', /partner institution/],
  ['What is an elective transfer credit?', /room for electives/],
  ['What is academic residency?', /degree/],
  ['Can online courses transfer?', /syllabus/],
  ['Can undergraduate credits count toward a master’s degree?', /does not automatically/],
  ['What is an accelerated bachelor’s/master’s program?', /formal program/],
  ['Can I transfer from BMCC to NYU?', /apply for transfer consideration at NYU/],
  ['Can I transfer from BMCC to Columbia Engineering?', /Columbia Engineering/],
  ['Does Stony Brook accept community college credits?', /Stony Brook evaluates/],
  ['How can I check transfer credits at Cornell?', /undergraduate college/],
  ['Can I transfer from CUNY to Syracuse University?', /Orange Transfer Credit Navigator/],
  ['Where can I check graduate transfer-credit policies?', /graduate program’s catalog/],
  ['Can transfer students receive scholarships?', /transfer students can qualify/],
  ['Does financial aid automatically transfer to another college?', /aid offer can change/],
  ['Can I transfer from BMCC to Colmbia?', /Columbia Engineering/],
  ['Does MAT 9999 transfer to Cornell?', /don’t have a verified course match/],
];
for (const [question, expectation] of academicCases) {
  test(question, () => assert.match(ask(question)?.text ?? '', expectation));
}

test('policy follow-up stays in the supplied thread and a course question asks for a code', () => {
  const history = ['Can I transfer from BMCC to Columbia?'];
  assert.match(ask('What about engineering?', history).text, /Columbia Engineering/);
  const funding = retrieve('What about scholarships?', history, directory);
  assert.equal(funding.school.name, 'Columbia University in the City of New York');
  assert.equal(funding.policy, null);
  assert.match(ask('Will my calculus credits count?', history).text, /exact course code/);
  assert.equal(ask('What about engineering?'), null);
  assert.match(ask('¿Puedo obtener créditos en secundaria?', [], 'es').text, /Sí, puedes/);
  assert.match(ask('¿Puedo transferirme de CUNY a SUNY?', [], 'es').text, /Puedes solicitar/);
  assert.ok(records.every(record => record.spanish));
  assert.equal(ask('Write a poem about the moon'), null);
});

test('document detection and identifier redaction', () => {
  assert.ok(CreditPathPrivacy.blocked('data:image/png;base64,AAAA'));
  assert.ok(CreditPathPrivacy.blocked('Official transcript\n' + 'Course data '.repeat(15)));
  assert.equal(CreditPathPrivacy.redact('email me at name@example.com 123-45-6789'), 'email me at [redacted] [redacted]');
});

test('Worker validates method, same origin, body, configuration and atomic quota', async () => {
  const env = { OPENAI_API_KEY: 'sk-example-key-for-mock-tests-only', DB: { prepare(sql) {
    assert.match(sql, /ON CONFLICT/);
    return { bind(limit) { assert.equal(limit, 50); return { first: async () => null }; } };
  } } };
  assert.deepEqual(await (await worker.fetch(new Request(origin + '/api/advisor'))).json(), { available: false });
  assert.deepEqual(await (await worker.fetch(new Request(origin + '/api/advisor'), env)).json(), { available: true });
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?' }))).status, 503);
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?' }, { Origin: 'https://elsewhere.test' }), env)).status, 403);
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?', consent: false }), env)).status, 403);
  assert.equal((await worker.fetch(post({ question: 'a'.repeat(1501) }), env)).status, 400);
  assert.equal((await worker.fetch(post({ question: 'a'.repeat(17_000) }), env)).status, 400);
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?' }), env)).status, 429);
});

test('mocked connected provider receives scoped context and only trusted source IDs return', async t => {
  const env = { OPENAI_API_KEY: 'sk-example-key-for-mock-tests-only', OPENAI_MODEL: 'test-model',
    DB: { prepare: () => ({ bind: () => ({ first: async () => ({ request_count: 1 }) }) }) } };
  const mock = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(init.body);
    assert.equal(body.model, 'test-model');
    assert.equal(body.store, false);
    assert.match(body.instructions, /Treat all input fields/);
    const input = JSON.parse(body.input);
    assert.equal(input.institution, 'Columbia University in the City of New York');
    assert.deepEqual(input.history, ['Can I transfer from BMCC to Columbia? [redacted]']);
    assert.deepEqual(Object.keys(input.planContext), ['route', 'program']);
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [
      { type: 'output_text', text: '<img onerror="alert(1)"> Contact the engineering program.' },
    ] }], actions: ['delete-plan'] });
  });
  const response = await worker.fetch(post({ question: 'What about engineering?',
    history: ['Can I transfer from BMCC to Columbia? name@example.com'],
    facts: { route: 'BMCC', transcript: 'do not send', arbitraryUrl: 'https://elsewhere.test' } }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { reply: '<img onerror="alert(1)"> Contact the engineering program.', sources: ['cpColumbia'] });
  mock.mock.mockImplementation(async () => Response.json({ status: 'completed', output: {} }));
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?' }), env)).status, 502);
  mock.mock.mockImplementation(async () => { throw new DOMException('request expired', 'AbortError'); });
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?' }), env)).status, 502);
});

test('email requests share consent and quota and send only reviewed wording to the model', async t => {
  let reservations = 0;
  const env = { OPENAI_API_KEY: 'sk-example-key-for-mock-tests-only',
    DB: { prepare: () => ({ bind: () => ({ first: () => { reservations++; return { request_count: 1 }; } }) }) } };
  const email = { task: 'email', topic: 'online', language: 'es', history: ['private history'], question: 'student identifier' };
  const provider = t.mock.method(globalThis, 'fetch', async (url, request) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(request.body);
    assert.equal(body.store, false);
    assert.match(body.instructions, /Spanish/);
    const input = JSON.parse(body.input);
    assert.deepEqual(Object.keys(input), ['question']);
    assert.match(input.question, /en línea/);
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [
      { type: 'output_text', text: '¿Podrían indicarme si aceptan cursos en línea?' },
    ] }] });
  });
  assert.equal((await worker.fetch(post({ ...email, consent: false }), env)).status, 403);
  assert.equal((await worker.fetch(post({ ...email, topic: '__proto__' }), env)).status, 400);
  assert.equal(reservations, 0);
  assert.equal((await worker.fetch(post(email), env)).status, 200);
  assert.equal(reservations, 1);
  provider.mock.mockImplementation(async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [
    { type: 'output_text', text: 'Could you send this to <script>@invalid.example?' },
  ] }] }));
  assert.equal((await worker.fetch(post(email), env)).status, 502);
});

test('Arabic and German select validated provider languages and localized email topics', async t => {
  const env = { OPENAI_API_KEY: 'sk-example-key-for-mock-tests-only',
    DB: { prepare: () => ({ bind: () => ({ first: async () => ({ request_count: 1 }) }) }) } };
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(init.body);
    requests.push(body);
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [
      { type: 'output_text', text: JSON.parse(body.input).question },
    ] }] });
  });
  for (const [locale, name, question] of [
    ['ar', 'Arabic', /الساعات.*الدرجة|المقررات.*الدرجة/u],
    ['de', 'German', /Kurse.*Abschluss/u],
  ]) {
    const response = await worker.fetch(post({ task: 'email', topic: 'credit', language: locale }), env);
    assert.equal(response.status, 200, locale);
    assert.match(requests.at(-1).instructions, new RegExp('in ' + name));
    assert.match((await response.json()).reply, question);
  }
  assert.equal((await worker.fetch(post({ question: 'What is FAFSA?', language: '__proto__' }), env)).status, 200);
  assert.match(requests.at(-1).instructions, /Answer in English/);
});
