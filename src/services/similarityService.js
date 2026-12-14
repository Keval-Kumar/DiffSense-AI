import { diffWordsWithSpace } from 'diff';
import {
  normalizeText,
  tokenizeWords,
  extractNamedEntities,
} from '../utils/textNormalization.js';

/**
 * Calculates exact textual similarity percentage (0 to 100) using
 * normalized word-level diff coverage + token frequency cosine similarity.
 */
export function calculateTextSimilarity(textA = '', textB = '') {
  const normA = normalizeText(textA, { collapseWhitespace: true });
  const normB = normalizeText(textB, { collapseWhitespace: true });

  if (!normA && !normB) return 100;
  if (!normA || !normB) return 0;
  if (normA === normB) return 100;

  const diffs = diffWordsWithSpace(normA, normB);
  let unchangedChars = 0;
  let totalChars = 0;

  for (const part of diffs) {
    const len = part.value.trim().length;
    if (!part.added && !part.removed) {
      unchangedChars += len;
      totalChars += len;
    } else {
      totalChars += len * 0.5;
    }
  }

  if (totalChars === 0) return 100;
  const ratio = (unchangedChars / totalChars) * 100;
  return Math.max(0, Math.min(100, Number(ratio.toFixed(1))));
}

/**
 * Computes token-based cosine similarity on normalized word frequencies.
 */
export function calculateTokenCosineSimilarity(textA = '', textB = '') {
  const tokensA = tokenizeWords(textA.toLowerCase());
  const tokensB = tokenizeWords(textB.toLowerCase());
  if (!tokensA.length && !tokensB.length) return 100;
  if (!tokensA.length || !tokensB.length) return 0;

  const freqA = new Map();
  const freqB = new Map();
  for (const t of tokensA) freqA.set(t, (freqA.get(t) || 0) + 1);
  for (const t of tokensB) freqB.set(t, (freqB.get(t) || 0) + 1);

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const [term, countA] of freqA) {
    magA += countA * countA;
    if (freqB.has(term)) dot += countA * freqB.get(term);
  }
  for (const countB of freqB.values()) {
    magB += countB * countB;
  }

  if (magA === 0 || magB === 0) return 0;
  return Number(((dot / (Math.sqrt(magA) * Math.sqrt(magB))) * 100).toFixed(1));
}

/**
 * Compares rule-based Named Entities (dates, numbers, proper entities) between two texts.
 */
export function compareNamedEntities(textA = '', textB = '') {
  const entA = extractNamedEntities(textA);
  const entB = extractNamedEntities(textB);

  const diffCategory = (listA, listB) => {
    const setA = new Set(listA);
    const setB = new Set(listB);
    return {
      removed: listA.filter((x) => !setB.has(x)),
      added: listB.filter((x) => !setA.has(x)),
    };
  };

  return {
    dates: diffCategory(entA.dates, entB.dates),
    numbers: diffCategory(entA.numbers, entB.numbers),
    entities: diffCategory(entA.entities, entB.entities),
  };
}

/**
 * Modular hook for optional Sentence Transformer / Semantic Similarity service.
 * Never fabricates semantic scores when no model/endpoint is configured.
 */
export async function analyzeSemanticSimilarity(textA = '', textB = '') {
  const endpoint =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_SEMANTIC_API_URL
      : null;

  if (!endpoint) {
    return {
      available: false,
      score: null,
      reason:
        'Semantic transformer analysis is unavailable (no external Sentence Transformer service configured). Exact NLP textual comparison is active.',
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ textA, textB }),
    });
    if (!response.ok) {
      throw new Error(`Semantic service returned ${response.status}`);
    }
    const data = await response.json();
    return {
      available: true,
      score: data.similarity,
      model: data.model || 'Sentence Transformer',
    };
  } catch (err) {
    return {
      available: false,
      score: null,
      reason: `Semantic service unreachable (${err.message}). Exact comparison remains active.`,
    };
  }
}
