import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const assetPaths = {
  '/workspace/locale.js': 'workspace/locale.js',
  '/workspace/copy.js': 'workspace/copy.js',
  '/workspace/discovery.js': 'workspace/discovery.js',
  '/workspace/router.js': 'workspace/router.js',
  '/transcript/parser.js': 'transcript/parser.js',
  '/assets/course-ocr.js': 'course-ocr.js',
  '/assets/course-pdf.js': 'course-pdf.js',
  '/advisor/navigation.js': 'advisor/navigation.js',
  '/advisor/privacy.js': 'advisor/privacy.js',
  '/advisor/email.js': 'advisor/email.js',
  '/advisor/knowledge.js': 'advisor/knowledge.js',
  '/advisor/institutions.json': 'advisor/institutions.json',
};
for (const name of ['text-transcript.pdf', 'scanned-transcript.pdf', 'portal.png', 'degree-audit.pdf', 'overlap.jpg', 'overlap.webp', 'mixed-transcript.pdf']) {
  assetPaths['/transcript/samples/' + name] = 'transcript/samples/' + name;
}
const [homepage, photo, worker, ...assets] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('campus-library.webp', root)),
  readFile(new URL('index.js', root), 'utf8'),
  ...Object.values(assetPaths).map(path => readFile(new URL(path, root), path.startsWith('transcript/samples/') ? 'base64' : 'utf8')),
]);

const embeddedAssets = [
  'const HOMEPAGE = ' + JSON.stringify(homepage) + ';',
  'const CAMPUS_PHOTO = Uint8Array.from(atob(' + JSON.stringify(photo.toString('base64')) + '), byte => byte.charCodeAt(0));',
  'const STATIC_ASSETS = ' + JSON.stringify(Object.fromEntries(
    Object.keys(assetPaths).map((path, index) => [path, assets[index]]))) + ';',
  assets[Object.keys(assetPaths).indexOf('/workspace/locale.js')],
  ...['knowledge', 'privacy', 'email'].map(name => assets[Object.keys(assetPaths).indexOf('/advisor/' + name + '.js')]),
  'const ADVISOR_DIRECTORY = CreditPathKnowledge.makeDirectory(JSON.parse(STATIC_ASSETS["/advisor/institutions.json"]));',
];

const output = process.argv[2] ? pathToFileURL(resolve(process.argv[2]) + '/') : new URL('dist/server/', root);
await mkdir(output, { recursive: true });
const bundle = [...embeddedAssets, worker].join('\n');
await writeFile(new URL('index.mjs', output), bundle);
if (!process.argv[2]) {
  await writeFile(new URL('index.js', output), bundle);
  const hosting = await readFile(new URL('.openai/hosting.json', root)).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (hosting) {
    const metadata = new URL('dist/.openai/', root);
    await mkdir(metadata, { recursive: true });
    await writeFile(new URL('hosting.json', metadata), hosting);
  }
}
