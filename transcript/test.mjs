import assert from 'node:assert/strict';
import { test } from 'node:test';
import './parser.js';

const normalizeCode = value => /^([A-Z]{2,8}) (\d{2,5}(?:\.\d{1,2})?[A-Z]{0,2})$/.test(value.toUpperCase())
  ? value.toUpperCase() : '';
const parse = (text, options = {}) => CreditPathTranscript.parse(text, { normalizeCode, ...options }).courses;

test('parses terms, missing fields, earned and attempted credits, and academic statuses', () => {
  const rows = parse(`Fall 2025
Course | Title | Attempted Credits | Earned Credits | Grade | Status
MAT 301 | Calculus I | 4.00 | 0.00 | W | Withdrawn
MAT 302 | Calculus II | 4.00 | 4.00 | B+ | Completed
CSC 101 | Computer Science | 3.00 | | | Registered
SPN 205A | Conversation | 3.00 | 0.00 | I | Incomplete
Spring 2026
MAT 301 | Calculus I | 4.00 | 4.00 | A | Completed
ECON 221 | Microeconomics | | | | Planned
PHY 215 | University Physics I | 4.00 | 0.00 | F | Failed
ENGL 206 | Literature | 3.00 | 3.00 | TR | Transfer credit
BIO 105 | Biology | 3.00 | 0.00 | NC | No credit`);
  assert.deepEqual(rows.map(({ code, name, credits, grade, progress, term, attempted, earned }) =>
    [code, name, credits, grade, progress, term, attempted, earned]), [
    ['MAT 301', 'Calculus I', 0, 'W', 'unsuccessful', 'Fall 2025', 4, 0],
    ['MAT 302', 'Calculus II', 4, 'B+', 'completed', 'Fall 2025', 4, 4],
    ['CSC 101', 'Computer Science', 3, '', 'in-progress', 'Fall 2025', 3, undefined],
    ['SPN 205A', 'Conversation', 0, 'I', 'in-progress', 'Fall 2025', 3, 0],
    ['MAT 301', 'Calculus I', 4, 'A', 'completed', 'Spring 2026', 4, 4],
    ['ECON 221', 'Microeconomics', null, '', 'planned', 'Spring 2026', undefined, undefined],
    ['PHY 215', 'University Physics I', 0, 'F', 'unsuccessful', 'Spring 2026', 4, 0],
    ['ENGL 206', 'Literature', 3, 'TR', 'completed', 'Spring 2026', 3, 3],
    ['BIO 105', 'Biology', 0, 'NC', 'unsuccessful', 'Spring 2026', 3, 0],
  ]);
});

test('parses compact, multiline and dash-separated codes and only repairs known OCR numbers', () => {
  const rows = parse(`CSC101 Introduction to
    Computer Science
MAT-3O1 Calculus I 4.00 B
ECON 2O5 Unknown course 3.00 A
PHY215 University Physics I
MATH 230A Statistics 2
CHE 201 General Chemistry I 99.00 A`, { ocr: true, knownCode: code => code === 'MAT 301' });
  assert.deepEqual(rows.map(row => [row.code, row.name, row.credits, row.grade, row.progress]), [
    ['CSC 101', 'Introduction to Computer Science', null, '', 'unknown'],
    ['MAT 301', 'Calculus I', 4, 'B', 'completed'],
    ['PHY 215', 'University Physics I', null, '', 'unknown'],
    ['MATH 230A', 'Statistics 2', null, '', 'unknown'],
    ['CHE 201', 'General Chemistry I', null, 'A', 'completed'],
  ]);
});

test('excludes administrative text and unfulfilled audit requirements', () => {
  const rows = parse(`Document 01234 ID 9988
Student ID 12345
GPA 3.98
SECTION 14725
FALL 2026
Completed courses
ENG 101 English Composition 3.00 A
Still needed: Choose one
BIO 101 Biology
PHY 215 or CHE 201
In-progress courses
MAT 301 Calculus I 4 credits
Page 2
Earned 47 Credits
Account 12345
MATH x12 bogus`);
  assert.deepEqual(rows.map(row => [row.code, row.progress, row.term]), [
    ['ENG 101', 'completed', 'Fall 2026'], ['MAT 301', 'in-progress', 'Fall 2026'],
  ]);
});

test('deduplicates overlap without overwriting edits or dropping repeats', () => {
  const [base, repeat] = parse(`Fall 2025
MAT 301 Calculus I 4.00 W
Spring 2026
MAT 301 Calculus I 4.00 A`);
  const originals = new WeakMap(), rows = [];
  const merge = records => CreditPathTranscript.merge(rows, records, normalizeCode, 20, originals);
  assert.equal(merge([{ ...base }]).added, 1);
  rows[0].name = 'Student correction';
  assert.deepEqual(merge([base, repeat, { ...repeat }]), { added: 1, updated: 0, duplicates: 2, conflicts: 1, limited: false });
  assert.deepEqual(rows.map(row => [row.name, row.term, row.grade]), [
    ['Student correction', 'Fall 2025', 'W'], ['Calculus I', 'Spring 2026', 'A'],
  ]);
});

test('transcript rows remain structured when a header is absent or damaged', () => {
  const records = parse(`Fall 2025
ENG 101 | English Composition | 3.00 | A
MAT 301 ¦ Analytic Geometry and Calculus I ¦ 4.00 ¦ B +
CSC 101 | Introduction to Computer Science | 3.00
ACC 122   Accounting Principles I   3.00   B
SPAN 205A │ Spanish Conversation │ 3.00 │ I │ Incomplete
HIS 120 | World History | 3.00 | P
PHY 215 or
    BIO 102 General Biology
CHE 201 General Chemistry I 4.00 F
MATH 220 | Introduction to
    Applied Mathematics | 3.00 | B
MATH 221 | Topics in Mathematics | 3.00 | Bt | Completed`);
  assert.deepEqual(records.map(row => [row.code, row.name, row.credits, row.grade, row.progress, row.term]), [
    ['ENG 101', 'English Composition', 3, 'A', 'completed', 'Fall 2025'],
    ['MAT 301', 'Analytic Geometry and Calculus I', 4, 'B+', 'completed', 'Fall 2025'],
    ['CSC 101', 'Introduction to Computer Science', 3, '', 'unknown', 'Fall 2025'],
    ['ACC 122', 'Accounting Principles I', 3, 'B', 'completed', 'Fall 2025'],
    ['SPAN 205A', 'Spanish Conversation', 3, 'I', 'in-progress', 'Fall 2025'],
    ['HIS 120', 'World History', 3, 'P', 'completed', 'Fall 2025'],
    ['CHE 201', 'General Chemistry I', 4, 'F', 'unsuccessful', 'Fall 2025'],
    ['MATH 220', 'Introduction to Applied Mathematics', 3, 'B', 'completed', 'Fall 2025'],
    ['MATH 221', 'Topics in Mathematics', 3, '', 'completed', 'Fall 2025'],
  ]);
});

test('complete and sparse imports merge in either order without filling an ambiguous attempt', () => {
  const records = parse(`Fall 2025
ACC 122 | Accounting Principles I | 3.00 | W
Spring 2026
ACC 122 | Accounting Principles I | 3.00 | B
MAT 301 | Calculus I | 4.00 | B+`);
  const sparse = parse('ACC 122 | Accounting Principles I\nMAT 301 | Calculus I');
  const merge = (rows, items, originals) => CreditPathTranscript.merge(rows, items, normalizeCode, 20, originals);
  for (const order of [[...sparse, ...records], [...records, ...sparse]]) {
    const rows = [];
    assert.equal(merge(rows, order, new WeakMap()).duplicates, 2);
    assert.deepEqual(rows.map(row => [row.code, row.grade]).sort(), [['ACC 122', 'B'], ['ACC 122', 'W'], ['MAT 301', 'B+']]);
  }
  const rows = [], originals = new WeakMap();
  merge(rows, [sparse[1]], originals);
  assert.equal(merge(rows, [records[2]], originals).updated, 1);
  assert.equal(rows[0].credits, 4);
  rows[0].grade = 'A';
  merge(rows, [records[2]], originals);
  assert.equal(rows[0].grade, 'A');
});
