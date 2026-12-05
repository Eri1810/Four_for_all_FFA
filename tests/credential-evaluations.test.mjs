import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = 'https://www.cuny.edu/admissions/undergraduate/apply/';
const robots = new URL('/robots.txt', source).href;
const publicPath = 'https://creditpath.example/api/credential-evaluations';
const day = 86_400_000;
const allowedPolicy = 'User-agent: *\nDisallow: /\nAllow: /admissions/undergraduate/apply/$\n';
let stage;

before(async () => {
  stage = await mkdtemp(join(tmpdir(), 'creditpath-credentials-'));
  await Promise.all([
    ...[
      'build.mjs', 'index.html', 'index.js', 'campus-library.webp', 'course-ocr.js', 'course-pdf.js',
      'ap-school-directory.js', 'ap-credit-policies.js', 'ap-credit-checker.js',
      'cuny-major-directory.js', 'cuny-major-requirements.js', 'major-requirements.js',
    ].map(name => copyFile(join(root, name), join(stage, name))),
    ...['advisor', 'transcript', 'workspace'].map(name => cp(join(root, name), join(stage, name), { recursive: true })),
  ]);
  await promisify(execFile)(process.execPath, [join(stage, 'build.mjs')]);
});

after(async () => {
  if (stage) await rm(stage, { recursive: true, force: true });
});

async function worker(instance) {
  return (await import(pathToFileURL(join(stage, 'dist/server/index.js')).href + '?' + instance)).default;
}

function agencyList(rows) {
  return `<div id=" eval-services"><p><strong>1. Approved Evaluation Services</strong></p></div>
    <div><p>Students may consider the following outside evaluation agencies:</p>
    <ul>${rows}</ul><div><strong>Documents to request from the Evaluation Service:</strong></div></div>`;
}

function mockCuny(t, responses) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const address = String(url);
    calls.push(address);
    assert.equal(options.redirect, 'manual');
    assert.equal(options.headers['User-Agent'], 'CreditPath/1.0');
    return responses(address);
  });
  return calls;
}

function database(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  return {
    migrate: sql => sqlite.exec(sql),
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      const query = (...values) => ({
        first: async () => statement.get(...values) ?? null,
        run: async () => statement.run(...values),
      });
      return { ...query(), bind: query };
    },
  };
}

test('guests get the verified snapshot when robots.txt blocks general crawlers', async t => {
  const calls = mockCuny(t, address => {
    assert.equal(address, robots);
    return new Response('User-agent: googlebot\nAllow: /\n\nUser-agent: *\nDisallow: /');
  });
  const app = await worker('robots-block');
  const response = await app.fetch(new Request(publicPath));
  assert.equal(response.status, 200);
  const directory = await response.json();
  assert.equal(directory.source, source + '#evalser');
  assert.ok(Number.isFinite(Date.parse(directory.verifiedAt)));
  assert.ok(directory.agencies.length);
  assert.ok(directory.agencies.every(agency => agency.website.startsWith('https://') && agency.contact));
  assert.deepEqual(await (await app.fetch(new Request(publicPath))).json(), directory);
  assert.deepEqual(calls, [robots]);
  assert.equal(await (await app.fetch(new Request(publicPath, { method: 'HEAD' }))).text(), '');
  assert.equal((await app.fetch(new Request(publicPath, { method: 'POST' }))).status, 405);
});

test('fetches the CUNY list once, refreshes after 24 hours, and retains the last success across Worker instances', async t => {
  const DB = database(t);
  DB.migrate(await readFile(join(root, '0001_credential_evaluation_cache.sql'), 'utf8'));
  let now = Date.now() + day;
  t.mock.method(Date, 'now', () => now);
  let html = agencyList(`<li><a href="https://www.wes.org/">World Education Services, Inc.</a></li>
    <li><a href="http://www.globelanguage.com"><span>Globe Language Services Inc.</span></a></li>`);
  const calls = mockCuny(t, address => {
    if (address === robots) return new Response(allowedPolicy);
    return html === null ? new Response('Unavailable', { status: 503 })
      : new Response(html, { headers: { 'Content-Type': 'text/html' } });
  });
  const get = async instance => (await (await worker(instance)).fetch(new Request(publicPath), { DB })).json();

  const first = await get('database-first');
  assert.deepEqual(first.agencies.map(agency => agency.name), ['World Education Services, Inc.', 'Globe Language Services Inc.']);
  assert.equal(first.agencies[1].website, 'https://www.globelanguage.com/');
  assert.ok(first.agencies[0].rush);
  assert.equal(first.verifiedAt, new Date(now).toISOString());
  assert.deepEqual(await get('database-still-fresh'), first);
  assert.deepEqual(calls, [robots, source]);

  now += day;
  html = agencyList('<li><a href="https://agency.example/">New Agency &amp; Associates</a></li>');
  const updated = await get('database-second');
  assert.deepEqual(updated.agencies, [{ name: 'New Agency & Associates', website: 'https://agency.example/' }]);
  assert.equal(updated.verifiedAt, new Date(now).toISOString());

  now += day;
  html = agencyList('<li><a href="https://agency.example/">New Agency</a></li><li>Incomplete agency</li>');
  assert.deepEqual(await get('database-malformed'), updated);
  assert.deepEqual(await get('database-malformed-cached'), updated);

  now += day;
  html = null;
  assert.deepEqual(await get('database-outage'), updated);
  assert.deepEqual(calls, [robots, source, robots, source, robots, source, robots, source]);
});

test('robots errors and blocks are never followed by a request for the admissions page', async t => {
  const responses = [
    new Response('Rate limited', { status: 429 }),
    new Response('', { status: 302, headers: { Location: 'https://other.example/robots.txt' } }),
    new Response('User-agent: *\nAllow: /\nUser-agent: CreditPath\nDisallow: /%61dmissions/'),
    new Response('User-agent: *\nDisallow: /admissions/*/apply/$\nAllow: /'),
  ];
  const calls = mockCuny(t, address => {
    assert.equal(address, robots);
    return responses.shift();
  });
  for (let index = 0; index < 4; index++) {
    const app = await worker('robots-failure-' + index);
    const directory = await (await app.fetch(new Request(publicPath))).json();
    assert.ok(directory.agencies.length);
  }
  assert.deepEqual(calls, [robots, robots, robots, robots]);
});
