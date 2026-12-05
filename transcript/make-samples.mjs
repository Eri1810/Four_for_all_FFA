// Generates entirely fictional test documents with the same Chromium used in browser QA.
import { makePdf } from './fixture-pdf.mjs';
import { writeFile } from 'node:fs/promises';
const { chromium } = await import(process.env.CREDITPATH_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch();
const folder = new URL('./samples/', import.meta.url);
const label = 'FICTIONAL DEMONSTRATION — NOT AN OFFICIAL TRANSCRIPT';
const records = [
  ['ENG 101', 'English Composition', '3.00', 'A', 'Completed'],
  ['MAT 301', 'Analytic Geometry and Calculus I', '4.00', 'B+', 'Completed'],
  ['HIS 120', 'World History', '3.00', 'P', 'Completed'],
  ['ACC 122', 'Accounting Principles I', '3.00', 'W', 'Withdrawn'],
  ['PHY 215', 'University Physics I', '4.00', 'F', 'Failed'],
  ['CSC 101', 'Introduction to Computer Science', '3.00', '', 'In progress'],
  ['CHE 201', 'General Chemistry I', '4.00', '', 'Registered'],
  ['MAT 302', 'Calculus II', '', '', 'Planned'],
  ['ACC 122', 'Accounting Principles I', '3.00', 'B', 'Completed'],
  ['SPAN 205A', 'Spanish Conversation', '3.00', 'I', 'Incomplete'],
];
const delimited = (row) => row.join(' | ');
const heading = 'Course | Title | Credits | Grade | Status';
const term1 = 'Fall 2025';
const term2 = 'Spring 2026';

async function portal(page, title, lines) {
  const html = '<body style="margin:0;font:28px Arial,sans-serif;color:#14243a;background:#eff4fa"><main style="padding:42px 55px">' +
    '<p style="color:#183d71;font-weight:bold">' + label + '</p><h1>' + title + '</h1>' +
    '<section style="padding:20px;background:white;border:2px solid #b9cce6">' +
    lines.map(line => '<div style="padding:8px 10px;font:28px Courier New,monospace">' + line + '</div>').join('') +
    '</section></main></body>';
  await page.setContent(html);
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const digital = [[label, 'Community College Academic Record', term1, heading.split(' | '), ...records.slice(0, 5)],
    [label, term2, heading, ...records.slice(5).map(delimited)]];
  await writeFile(new URL('text-transcript.pdf', folder), makePdf(digital));
  await portal(page, 'Academic course history', [term1, heading, ...records.slice(0, 4).map(delimited)]);
  await writeFile(new URL('portal.png', folder), await page.screenshot());
  const jpg = await page.screenshot({ type: 'jpeg', quality: 94 });
  await writeFile(new URL('scanned-transcript.pdf', folder), makePdf([jpg]));
  await writeFile(new URL('mixed-transcript.pdf', folder), makePdf([digital[1], jpg]));
  await portal(page, 'Degree audit', [
    'Completed courses', term1, heading, ...records.slice(0, 2).map(delimited),
    'In-progress courses', term2, heading, delimited(records[5]),
    'Still needed: pick one of these options', 'CHE 201 General Chemistry I', 'PHY 215 or BIO 102',
  ]);
  await writeFile(new URL('degree-audit.pdf', folder), makePdf([[label, 'Degree audit', 'Completed courses', term1, heading,
    ...records.slice(0, 2).map(delimited), 'In-progress courses', term2, heading, delimited(records[5]),
    'Still needed: pick one of these options', 'CHE 201 General Chemistry I', 'PHY 215 or BIO 102']]));
  await portal(page, 'Overlapping registration record', [term1, heading, ...records.slice(2, 5).map(delimited)]);
  await writeFile(new URL('overlap.jpg', folder), await page.screenshot({ type: 'jpeg', quality: 94 }));
  const webp = await page.evaluate(async png => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + png;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', .96).split(',')[1];
  }, (await page.screenshot()).toString('base64'));
  await writeFile(new URL('overlap.webp', folder), Buffer.from(webp, 'base64'));
} finally {
  await browser.close();
}
