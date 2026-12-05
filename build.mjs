import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const scriptPaths = [
  '/assets/course-ocr.js',
  '/assets/course-pdf.js',
  '/ap-school-directory.js',
  '/ap-credit-policies.js',
  '/ap-credit-checker.js',
];
const [homepage, photo, worker, ...scripts] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('campus-library.webp', root)),
  readFile(new URL('index.js', root), 'utf8'),
  ...scriptPaths.map(path => readFile(new URL(path.slice(path.lastIndexOf('/') + 1), root), 'utf8')),
]);

// Sites serves this Worker as one deployable module, including the existing app.
const embeddedAssets = [
  'const HOMEPAGE = ' + JSON.stringify(homepage) + ';',
  'const CAMPUS_PHOTO = Uint8Array.from(atob(' + JSON.stringify(photo.toString('base64')) + '), byte => byte.charCodeAt(0));',
  'const CLIENT_SCRIPTS = ' + JSON.stringify(Object.fromEntries(
    scriptPaths.map((path, index) => [path, scripts[index]]))) + ';',
];

await mkdir(new URL('dist/server/', root), { recursive: true });
await writeFile(new URL('dist/server/index.js', root), [...embeddedAssets, worker].join('\n'));

const hosting = new URL('.openai/hosting.json', root);
try {
  const hostingDestination = new URL('dist/.openai/', root);
  await mkdir(hostingDestination, { recursive: true });
  await copyFile(hosting, new URL('hosting.json', hostingDestination));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
