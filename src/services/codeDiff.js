import { diffLines, diffChars, createPatch } from 'diff';
import { calculateTextSimilarity } from './similarityService.js';

function normalizeCodeNewlines(code = '') {
  return String(code).replace(/\r\n?/g, '\n');
}

function splitLinesPreservingFormat(block = '') {
  const lines = block.split('\n');
  // diffLines appends a trailing newline to chunks, producing one empty element at the end
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/**
 * Universal language-independent line-level + character-level code diff engine.
 * Preserves indentation, whitespace, and blank lines.
 * Does NOT execute code or claim logic/bug detection.
 */
export function compareCode(originalCode = '', updatedCode = '', options = {}) {
  const { filename = 'code', language = 'plaintext' } = options;
  const normA = normalizeCodeNewlines(originalCode);
  const normB = normalizeCodeNewlines(updatedCode);

  const chunks = diffLines(normA, normB);
  const rows = [];
  let origLineNum = 1;
  let updLineNum = 1;
  let changeCounter = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    if (!chunk.added && !chunk.removed) {
      const lines = splitLinesPreservingFormat(chunk.value);
      for (const line of lines) {
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'unchanged',
          originalLine: origLineNum++,
          updatedLine: updLineNum++,
          originalContent: line,
          updatedContent: line,
          charDiff: null,
          changeIndex: null,
        });
      }
      continue;
    }

    const nextChunk = chunks[i + 1];
    if (chunk.removed && nextChunk && nextChunk.added) {
      const removedLines = splitLinesPreservingFormat(chunk.value);
      const addedLines = splitLinesPreservingFormat(nextChunk.value);
      const pairCount = Math.min(removedLines.length, addedLines.length);

      for (let j = 0; j < pairCount; j++) {
        const origLine = removedLines[j];
        const updLine = addedLines[j];
        const charDiff = diffChars(origLine, updLine);
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'modified',
          originalLine: origLineNum++,
          updatedLine: updLineNum++,
          originalContent: origLine,
          updatedContent: updLine,
          charDiff,
          changeIndex: changeCounter++,
        });
      }

      for (let j = pairCount; j < removedLines.length; j++) {
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'removed',
          originalLine: origLineNum++,
          updatedLine: null,
          originalContent: removedLines[j],
          updatedContent: null,
          charDiff: null,
          changeIndex: changeCounter++,
        });
      }

      for (let j = pairCount; j < addedLines.length; j++) {
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'added',
          originalLine: null,
          updatedLine: updLineNum++,
          originalContent: null,
          updatedContent: addedLines[j],
          charDiff: null,
          changeIndex: changeCounter++,
        });
      }

      i++;
      continue;
    }

    if (chunk.removed) {
      const lines = splitLinesPreservingFormat(chunk.value);
      for (const line of lines) {
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'removed',
          originalLine: origLineNum++,
          updatedLine: null,
          originalContent: line,
          updatedContent: null,
          charDiff: null,
          changeIndex: changeCounter++,
        });
      }
    } else if (chunk.added) {
      const lines = splitLinesPreservingFormat(chunk.value);
      for (const line of lines) {
        rows.push({
          id: `code-row-${rows.length}`,
          type: 'added',
          originalLine: null,
          updatedLine: updLineNum++,
          originalContent: null,
          updatedContent: line,
          charDiff: null,
          changeIndex: changeCounter++,
        });
      }
    }
  }

  const addedLines = rows.filter((r) => r.type === 'added').length;
  const removedLines = rows.filter((r) => r.type === 'removed').length;
  const modifiedLines = rows.filter((r) => r.type === 'modified').length;
  const unchangedLines = rows.filter((r) => r.type === 'unchanged').length;
  const originalLinesCount = normA === '' ? 0 : normA.split('\n').length;
  const updatedLinesCount = normB === '' ? 0 : normB.split('\n').length;

  const similarity =
    normA === normB ? 100 : calculateTextSimilarity(normA, normB);

  const unifiedDiff = createPatch(
    filename,
    normA,
    normB,
    'Original',
    'Updated',
    { context: 3 }
  );

  const explanation = buildCodeExplanation({
    language,
    originalLinesCount,
    updatedLinesCount,
    addedLines,
    removedLines,
    modifiedLines,
    similarity,
  });

  return {
    rows,
    totalChanges: changeCounter,
    unifiedDiff,
    explanation,
    stats: {
      originalLines: originalLinesCount,
      updatedLines: updatedLinesCount,
      addedLines,
      removedLines,
      modifiedLines,
      unchangedLines,
      similarity,
    },
  };
}

function buildCodeExplanation({
  language,
  originalLinesCount,
  updatedLinesCount,
  addedLines,
  removedLines,
  modifiedLines,
  similarity,
}) {
  if (addedLines === 0 && removedLines === 0 && modifiedLines === 0) {
    return `Both ${language} code versions are textually identical (${originalLinesCount} lines, 100% similarity).`;
  }

  return `Textual comparison (${language}): ${originalLinesCount} original lines vs. ${updatedLinesCount} updated lines (${similarity}% textual similarity). Found ${addedLines} added line(s), ${removedLines} removed line(s), and ${modifiedLines} modified line(s) with character-level token highlighting. Note: DiffSense AI reports textual and structural differences only, not runtime logic or bug correctness.`;
}
