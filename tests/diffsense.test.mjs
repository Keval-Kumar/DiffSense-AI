import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { compareDocumentText } from '../src/services/textDiff.js';
import { extractPptxText } from '../src/services/pptxExtractor.js';
import { compareCode } from '../src/services/codeDiff.js';

// ========================
// DOCUMENT TESTS (1 - 6)
// ========================

test('Document Test 1: Two identical documents -> 100% similarity, 0 additions/removals', () => {
  const doc = 'DiffSense AI analyzes documents accurately. It preserves sentence boundaries.';
  const res = compareDocumentText(doc, doc);
  assert.equal(res.stats.similarity, 100);
  assert.equal(res.stats.additions, 0);
  assert.equal(res.stats.removals, 0);
  assert.equal(res.stats.modifications, 0);
});

test('Document Test 2: Additional sentence -> highlighted as added', () => {
  const docA = 'First sentence stays the same.';
  const docB = 'First sentence stays the same. Second sentence is newly added.';
  const res = compareDocumentText(docA, docB);
  assert.equal(res.stats.additions, 1);
  assert.equal(res.stats.removals, 0);
  const addedRow = res.rows.find((r) => r.type === 'added');
  assert.ok(addedRow);
  assert.match(addedRow.updatedText, /Second sentence is newly added/);
});

test('Document Test 3: Removed sentence -> highlighted as removed', () => {
  const docA = 'Keep this sentence. Remove this sentence.';
  const docB = 'Keep this sentence.';
  const res = compareDocumentText(docA, docB);
  assert.equal(res.stats.removals, 1);
  assert.equal(res.stats.additions, 0);
  const removedRow = res.rows.find((r) => r.type === 'removed');
  assert.ok(removedRow);
  assert.match(removedRow.originalText, /Remove this sentence/);
});

test('Document Test 4: Date changes from 10 January to 15 January -> highlighted & tracked in entityChanges', () => {
  const docA = 'The project deadline is 10 January for all teams.';
  const docB = 'The project deadline is 15 January for all teams.';
  const res = compareDocumentText(docA, docB);
  assert.equal(res.stats.modifications, 1);
  const modRow = res.rows.find((r) => r.type === 'modified');
  assert.ok(modRow);
  assert.ok(modRow.wordDiff.some((p) => p.removed && p.value.includes('10')));
  assert.ok(modRow.wordDiff.some((p) => p.added && p.value.includes('15')));
  assert.ok(res.entityChanges.dates.removed.includes('10 January'));
  assert.ok(res.entityChanges.dates.added.includes('15 January'));
});

test('Document Test 5: PPTX slide extraction and comparison works', async () => {
  const createPptxBuffer = async (slideTexts) => {
    const zip = new JSZip();
    slideTexts.forEach((txt, idx) => {
      zip.file(
        `ppt/slides/slide${idx + 1}.xml`,
        `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>${txt}</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
      );
    });
    return zip.generateAsync({ type: 'arraybuffer' });
  };

  const bufA = await createPptxBuffer(['Welcome to DiffSense AI', 'Original slide two']);
  const bufB = await createPptxBuffer(['Welcome to DiffSense AI', 'Updated slide two']);

  const extA = await extractPptxText(bufA);
  const extB = await extractPptxText(bufB);

  assert.equal(extA.pages.length, 2);
  assert.equal(extA.boundaryType, 'slide');
  const diff = compareDocumentText(extA.text, extB.text);
  assert.equal(diff.stats.modifications, 1);
});

// ========================
// CODE TESTS (1 - 6)
// ========================

test('Code Test 1: Identical code -> 0 differences, 100% similarity', () => {
  const code = 'function add(a, b) {\n  return a + b;\n}';
  const res = compareCode(code, code, { language: 'javascript' });
  assert.equal(res.totalChanges, 0);
  assert.equal(res.stats.similarity, 100);
});

test('Code Test 2: Operator changes from + to - -> exact character highlighted', () => {
  const codeA = 'const total = price + tax;';
  const codeB = 'const total = price - tax;';
  const res = compareCode(codeA, codeB, { language: 'javascript' });
  assert.equal(res.stats.modifiedLines, 1);
  const mod = res.rows.find((r) => r.type === 'modified');
  assert.ok(mod);
  assert.ok(mod.charDiff.some((p) => p.removed && p.value === '+'));
  assert.ok(mod.charDiff.some((p) => p.added && p.value === '-'));
});

test('Code Test 3: One line added -> added line detected', () => {
  const codeA = 'x = 1\ny = 2';
  const codeB = 'x = 1\ny = 2\nz = 3';
  const res = compareCode(codeA, codeB, { language: 'python' });
  assert.equal(res.stats.addedLines, 1);
  assert.equal(res.stats.removedLines, 0);
});

test('Code Test 4: One line removed -> removed line detected', () => {
  const codeA = 'int a = 1;\nint b = 2;\nint c = 3;';
  const codeB = 'int a = 1;\nint c = 3;';
  const res = compareCode(codeA, codeB, { language: 'c' });
  assert.equal(res.stats.removedLines, 1);
  assert.equal(res.stats.addedLines, 0);
});

test('Code Test 5: Multi-language support (Python, Java, C, JS) works uniformly', () => {
  const samples = [
    ['python', 'def f():\n    return 1', 'def f():\n    return 2'],
    ['java', 'class A { int x = 1; }', 'class A { int x = 2; }'],
    ['c', '#include <stdio.h>\nint main() { return 0; }', '#include <stdio.h>\nint main() { return 1; }'],
    ['javascript', 'const a = 1;', 'const a = 2;'],
  ];
  for (const [lang, a, b] of samples) {
    const res = compareCode(a, b, { language: lang });
    assert.equal(res.stats.modifiedLines, 1, `Failed for ${lang}`);
  }
});

test('Code Test 6: Indentation and blank lines are preserved', () => {
  const codeA = 'def hello():\n    print("hi")\n\n    return True';
  const codeB = 'def hello():\n  print("hi")\n\n    return True';
  const res = compareCode(codeA, codeB, { language: 'python' });
  assert.equal(res.stats.modifiedLines, 1);
  const mod = res.rows.find((r) => r.type === 'modified');
  assert.equal(mod.originalContent, '    print("hi")');
  assert.equal(mod.updatedContent, '  print("hi")');
});
