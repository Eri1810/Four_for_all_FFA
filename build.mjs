import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const assetFiles = [
  'course-ocr.js', 'course-pdf.js',
  'ap-school-directory.js', 'ap-credit-policies.js', 'ap-credit-checker.js',
  'cuny-major-directory.js', 'cuny-major-requirements.js', 'major-requirements.js',
  'workspace/router.js', 'workspace/copy.js',
  'workspace/discovery.js', 'advisor/navigation.js', 'advisor/privacy.js',
  'advisor/knowledge.js', 'advisor/email.js', 'advisor/institutions.json', 'transcript/parser.js',
  ...(await readdir(new URL('transcript/samples/', root))).map(file => 'transcript/samples/' + file),
];
const [homepage, photo, worker, hosting, privacy, email, ...assets] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('campus-library.webp', root)),
  readFile(new URL('index.js', root), 'utf8'),
  readFile(new URL('.openai/hosting.json', root)).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }),
  readFile(new URL('advisor/privacy.js', root), 'utf8'),
  readFile(new URL('advisor/email.js', root), 'utf8'),
  ...assetFiles.map(file => readFile(new URL(file, root))),
]);

// Sites serves this Worker as one deployable module, including the existing app.
const credentialEvaluationData = JSON.parse(
  homepage.match(/<script id="creditpath-credential-evaluation-data" type="application\/json">([\s\S]*?)<\/script>/)[1],
);
const embeddedAssets = [
  'const HOMEPAGE = ' + JSON.stringify(homepage) + ';',
  'const CREDENTIAL_EVALUATION_DATA = ' + JSON.stringify(credentialEvaluationData) + ';',
  'const CAMPUS_PHOTO = Uint8Array.from(atob(' + JSON.stringify(photo.toString('base64')) + '), byte => byte.charCodeAt(0));',
  privacy,
  email,
  'const SITE_ASSETS = ' + JSON.stringify(Object.fromEntries(
    assetFiles.map((file, index) => ['/' + file, assets[index].toString('base64')]))) + ';',
];

await mkdir(new URL('dist/server/', root), { recursive: true });
await writeFile(new URL('dist/server/index.js', root), [...embeddedAssets, worker].join('\n'));
if (hosting) {
  await mkdir(new URL('dist/.openai/', root), { recursive: true });
  await writeFile(new URL('dist/.openai/hosting.json', root), hosting);
}
