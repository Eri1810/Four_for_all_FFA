import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import './locale.js';
import './copy.js';
import './router.js';

const source = await readFile(new URL('../index.html', import.meta.url), 'utf8');
function literal(name, close) {
  const start = source.indexOf('const ' + name + ' = ') + name.length + 9;
  return runInNewContext('(' + source.slice(start, source.indexOf(close, start) + close.length - 1) + ')');
}
const hub = literal('HUB_COPY', '\n};');
const ui = literal('UI_ROWS', '\n];');
const placeholders = text => [...text.matchAll(/\{(?:\d+|[a-zA-Z]+)\}/g)].map(item => item[0]).sort();

test('static and literal dynamic translation ids have copy in all eight supported languages', () => {
  const keys = new Set([
    ...[...source.split('<script')[0].matchAll(/data-i18n="([\w-]+)"/g)].map(match => match[1]),
    ...[...source.matchAll(/\bt\(['"]([\w-]+)['"]\)/g)].map(match => match[1]),
  ]);
  for (const key of keys) {
    assert.ok(Object.hasOwn(hub, key), key);
    for (const language of Object.keys(CreditPathLocale.languages)) {
      const translated = CreditPathCopy.get('hub', key, language) ?? hub[key][CreditPathLocale.legacy.indexOf(language)];
      assert.ok(typeof translated === 'string' && translated, language + ' ' + key);
      assert.deepEqual(placeholders(translated), placeholders(hub[key][0]), language + ' ' + key);
    }
  }
});

test('new catalog preserves all placeholders and locale ids are validated', () => {
  for (const language of ['ar', 'de', 'es']) {
    for (const key of CreditPathCopy.phrases) {
      const translated = CreditPathCopy.get('ui', key, language);
      if (translated) assert.deepEqual(placeholders(translated), placeholders(key), language + ' ' + key);
    }
    for (const [key, values] of Object.entries(hub)) {
      const translated = CreditPathCopy.get('hub', key, language);
      if (translated) assert.deepEqual(placeholders(translated), placeholders(values[0]), language + ' ' + key);
    }
  }
  for (const value of ['ur', 'ru', '__proto__', '', null, ['ar']]) assert.equal(CreditPathLocale.validate(value), 'en');
  assert.equal(CreditPathLocale.direction('ar'), 'rtl');
  assert.equal(CreditPathLocale.direction('de'), 'ltr');
});

test('only registered hash routes and fixed aliases are resolved', () => {
  const routes = new Map([['#/', 'overview'], ['#/loans-and-other-aid', 'loans'], ['#/semester-plan', 'plan']]);
  assert.deepEqual(CreditPathRouter.resolve('#/home', routes, 'overview'), { view: 'overview', canonical: '#/' });
  assert.deepEqual(CreditPathRouter.resolve('#/loans', routes, 'overview'), { view: 'loans', canonical: '#/loans-and-other-aid' });
  assert.deepEqual(CreditPathRouter.resolve('#/loans?student=example', routes, 'plan'), { view: 'plan', canonical: '#/semester-plan' });
});

if (process.env.CREDITPATH_COPY_REPORT) {
  const aidRows = Object.values(literal('AID_STEPS', '\n};')).flatMap(step => [step.title, step.text]);
  const fundingRows = Object.values(literal('FUNDING_CATEGORIES', '\n};'));
  const phraseBook = new Map([...ui, ...aidRows, ...fundingRows].map(row => [row[0], row]));
  for (const phrase of CreditPathCopy.phrases) if (!phraseBook.has(phrase)) phraseBook.set(phrase, [phrase]);
  for (const language of Object.keys(CreditPathLocale.languages)) {
    const index = CreditPathLocale.legacy.indexOf(language);
    const knownHub = Object.entries(hub).filter(([key, values]) => values[index] || CreditPathCopy.get('hub', key, language)).length;
    const knownUi = [...phraseBook].filter(([phrase, row]) => row[index] || CreditPathCopy.get('ui', phrase, language)).length;
    console.log(language, 'keyed', knownHub + '/' + Object.keys(hub).length, 'phrase entries', knownUi + '/' + phraseBook.size);
  }
}
