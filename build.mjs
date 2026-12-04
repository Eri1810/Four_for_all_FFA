import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const readerPaths = ['/assets/course-ocr.js', '/assets/course-pdf.js'];
const [homepage, photo, worker, hosting, ...readers] = await Promise.all([
  readFile(new URL('public/index.html', root), 'utf8'),
  readFile(new URL('public/assets/campus-library.webp', root)),
  readFile(new URL('worker/index.js', root), 'utf8'),
  readFile(new URL('.openai/hosting.json', root)),
  ...readerPaths.map(path => readFile(new URL('public' + path, root), 'utf8')),
]);

// Sites serves this Worker as one deployable module, including the existing app.
const embeddedAssets = [
  'const HOMEPAGE = ' + JSON.stringify(homepage) + ';',
  'const CAMPUS_PHOTO = Uint8Array.from(atob(' + JSON.stringify(photo.toString('base64')) + '), byte => byte.charCodeAt(0));',
  'const COURSE_READER_SCRIPTS = ' + JSON.stringify(Object.fromEntries(
    readerPaths.map((path, index) => [path, readers[index]]))) + ';',
];

await Promise.all([
  mkdir(new URL('dist/server/', root), { recursive: true }),
  mkdir(new URL('dist/.openai/', root), { recursive: true }),
]);
await Promise.all([
  writeFile(new URL('dist/server/index.js', root), [...embeddedAssets, worker].join('\n')),
  writeFile(new URL('dist/.openai/hosting.json', root), hosting),
]);
