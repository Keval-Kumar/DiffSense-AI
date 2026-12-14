import { diffArrays, diffWordsWithSpace } from 'diff';
import {
  normalizeText,
  segmentSentences,
  countWords,
} from '../utils/textNormalization.js';
import {
  calculateTextSimilarity,
  calculateTokenCosineSimilarity,
  compareNamedEntities,
} from './similarityService.js';

function sentencePairSimilarity(sentA, sentB) {
  const wordsA = new Set(sentA.toLowerCase().split(/\s+/).filter(Boolean));
  const wordsB = new Set(sentB.toLowerCase().split(/\s+/).filter(Boolean));
  if (!wordsA.size || !wordsB.size) return 0;
  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }
  return overlap / Math.max(wordsA.size, wordsB.size);
}

/**
 * Aligns sentences between two texts and produces side-by-side rows
 * with inline word-level highlighting for modified sentences.
 */
export function compareDocumentText(originalText = '', updatedText = '') {
  const cleanA = normalizeText(originalText);
  const cleanB = normalizeText(updatedText);

  const sentencesA = segmentSentences(cleanA);
  const sentencesB = segmentSentences(cleanB);

  const chunks = diffArrays(sentencesA, sentencesB, {
    comparator: (left, right) => left === right,
  });

  const rows = [];
  let changeCounter = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    if (!chunk.added && !chunk.removed) {
      for (const s of chunk.value) {
        rows.push({
          id: `row-${rows.length}`,
          type: 'unchanged',
          originalText: s,
          updatedText: s,
          wordDiff: null,
          changeIndex: null,
        });
      }
      continue;
    }

    // Check if a removed block is immediately followed by an added block -> align as modified/paired
    const nextChunk = chunks[i + 1];
    if (chunk.removed && nextChunk && nextChunk.added) {
      const removedList = chunk.value;
      const addedList = nextChunk.value;
      const pairCount = Math.min(removedList.length, addedList.length);

      for (let j = 0; j < pairCount; j++) {
        const orig = removedList[j];
        const upd = addedList[j];
        const sim = sentencePairSimilarity(orig, upd);

        if (sim >= 0.2) {
          const wordDiff = diffWordsWithSpace(orig, upd);
          rows.push({
            id: `row-${rows.length}`,
            type: 'modified',
            originalText: orig,
            updatedText: upd,
            wordDiff,
            changeIndex: changeCounter++,
          });
        } else {
          rows.push({
            id: `row-${rows.length}`,
            type: 'removed',
            originalText: orig,
            updatedText: '',
            wordDiff: null,
            changeIndex: changeCounter++,
          });
          rows.push({
            id: `row-${rows.length}`,
            type: 'added',
            originalText: '',
            updatedText: upd,
            wordDiff: null,
            changeIndex: changeCounter++,
          });
        }
      }

      // Remaining unpaired removed sentences
      for (let j = pairCount; j < removedList.length; j++) {
        rows.push({
          id: `row-${rows.length}`,
          type: 'removed',
          originalText: removedList[j],
          updatedText: '',
          wordDiff: null,
          changeIndex: changeCounter++,
        });
      }

      // Remaining unpaired added sentences
      for (let j = pairCount; j < addedList.length; j++) {
        rows.push({
          id: `row-${rows.length}`,
          type: 'added',
          originalText: '',
          updatedText: addedList[j],
          wordDiff: null,
          changeIndex: changeCounter++,
        });
      }

      i++; // Skip nextChunk since we consumed it
      continue;
    }

    if (chunk.removed) {
      for (const s of chunk.value) {
        rows.push({
          id: `row-${rows.length}`,
          type: 'removed',
          originalText: s,
          updatedText: '',
          wordDiff: null,
          changeIndex: changeCounter++,
        });
      }
    } else if (chunk.added) {
      for (const s of chunk.value) {
        rows.push({
          id: `row-${rows.length}`,
          type: 'added',
          originalText: '',
          updatedText: s,
          wordDiff: null,
          changeIndex: changeCounter++,
        });
      }
    }
  }

  const additions = rows.filter((r) => r.type === 'added').length;
  const removals = rows.filter((r) => r.type === 'removed').length;
  const modifications = rows.filter((r) => r.type === 'modified').length;
  const unchanged = rows.filter((r) => r.type === 'unchanged').length;

  const originalWords = countWords(cleanA);
  const updatedWords = countWords(cleanB);
  const similarity = calculateTextSimilarity(cleanA, cleanB);
  const cosineSimilarity = calculateTokenCosineSimilarity(cleanA, cleanB);
  const entityChanges = compareNamedEntities(cleanA, cleanB);

  const summaryText = buildDocumentSummary({
    similarity,
    additions,
    removals,
    modifications,
    unchanged,
    originalWords,
    updatedWords,
    entityChanges,
  });

  return {
    rows,
    totalChanges: changeCounter,
    stats: {
      originalWords,
      updatedWords,
      additions,
      removals,
      modifications,
      unchanged,
      similarity,
      cosineSimilarity,
    },
    entityChanges,
    summaryText,
  };
}

/**
 * Compares two documents page-by-page (or slide-by-slide) when both have page boundaries.
 */
export function compareDocumentsByPages(pagesA = [], pagesB = []) {
  const maxPages = Math.max(pagesA.length, pagesB.length);
  const pageResults = [];

  for (let i = 0; i < maxPages; i++) {
    const pageA = pagesA[i] || { number: i + 1, label: `Page ${i + 1}`, text: '' };
    const pageB = pagesB[i] || { number: i + 1, label: `Page ${i + 1}`, text: '' };
    const comparison = compareDocumentText(pageA.text, pageB.text);
    pageResults.push({
      pageNumber: i + 1,
      label: pageA.label || pageB.label || `Page ${i + 1}`,
      ...comparison,
    });
  }

  return pageResults;
}

function buildDocumentSummary({
  similarity,
  additions,
  removals,
  modifications,
  unchanged,
  originalWords,
  updatedWords,
  entityChanges,
}) {
  if (similarity === 100 && additions === 0 && removals === 0 && modifications === 0) {
    return `Both documents are textually identical (${originalWords} words, 100% similarity).`;
  }

  const parts = [
    `Overall textual similarity is ${similarity}% (${originalWords} original words vs. ${updatedWords} updated words).`,
    `Detected ${additions} added, ${removals} removed, ${modifications} modified, and ${unchanged} unchanged sentences.`,
  ];

  if (entityChanges.dates.removed.length || entityChanges.dates.added.length) {
    parts.push(
      `Date changes: ${entityChanges.dates.removed.join(', ') || 'none'} -> ${
        entityChanges.dates.added.join(', ') || 'none'
      }.`
    );
  }
  if (entityChanges.numbers.removed.length || entityChanges.numbers.added.length) {
    parts.push(
      `Numeric/value changes: ${entityChanges.numbers.removed.slice(0, 5).join(', ') || 'none'} -> ${
        entityChanges.numbers.added.slice(0, 5).join(', ') || 'none'
      }.`
    );
  }

  return parts.join(' ');
}
