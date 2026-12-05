import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const readers = ['course-ocr.js', 'course-pdf.js'];
const [homepage, photo, worker, ...scripts] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('campus-library.webp', root)),
  readFile(new URL('index.js', root), 'utf8'),
  ...readers.map(path => readFile(new URL(path, root), 'utf8')),
]);

// Sites serves this Worker as one deployable module, including the existing app.
const credentialEvaluationData = JSON.parse(
  homepage.match(/<script id="creditpath-credential-evaluation-data" type="application\/json">([\s\S]*?)<\/script>/)[1],
);
const embeddedAssets = [
  'const HOMEPAGE = ' + JSON.stringify(homepage) + ';',
  'const CREDENTIAL_EVALUATION_DATA = ' + JSON.stringify(credentialEvaluationData) + ';',
  'const CAMPUS_PHOTO = Uint8Array.from(atob(' + JSON.stringify(photo.toString('base64')) + '), byte => byte.charCodeAt(0));',
  'const COURSE_READER_SCRIPTS = ' + JSON.stringify(Object.fromEntries(
    readers.map((path, index) => ['/assets/' + path, scripts[index]]))) + ';',
];

await mkdir(new URL('dist/server/', root), { recursive: true });
await writeFile(new URL('dist/server/index.js', root), [...embeddedAssets, worker].join('\n'));

const hosting = await readFile(new URL('.openai/hosting.json', root)).catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
if (hosting) {
  await mkdir(new URL('dist/.openai/', root), { recursive: true });
  await writeFile(new URL('dist/.openai/hosting.json', root), hosting);
}
