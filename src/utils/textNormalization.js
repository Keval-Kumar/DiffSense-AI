/**
 * NLP text normalization, tokenization, sentence segmentation, and rule-based entity extraction.
 */

const STOP_START_WORDS = new Set([
  'The', 'A', 'An', 'In', 'On', 'At', 'To', 'For', 'Of', 'With', 'By', 'From',
  'This', 'That', 'These', 'Those', 'It', 'We', 'They', 'He', 'She', 'As', 'But',
  'And', 'Or', 'If', 'When', 'While', 'Where', 'After', 'Before', 'During',
]);

export function normalizeText(text = '', options = {}) {
  const { collapseWhitespace = false, lowercase = false } = options;
  let result = String(text).normalize('NFC').replace(/\r\n?/g, '\n');
  if (collapseWhitespace) {
    result = result.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  if (lowercase) {
    result = result.toLowerCase();
  }
  return result;
}

export function tokenizeWords(text = '') {
  const matches = normalizeText(text).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches || [];
}

export function countWords(text = '') {
  return tokenizeWords(text).length;
}

export function segmentSentences(text = '') {
  const normalized = normalizeText(text, { collapseWhitespace: false });
  if (!normalized.trim()) return [];

  // Split on sentence-ending punctuation followed by whitespace or end, or explicit newlines
  const rawParagraphs = normalized.split(/\n+/);
  const sentences = [];

  for (const para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    // Avoid splitting common abbreviations like Dr., Mr., Ms., Prof., e.g., i.e., vs.
    const protectedText = trimmed.replace(
      /\b(Dr|Mr|Mrs|Ms|Prof|Sr|Jr|vs|etc|e\.g|i\.e|Fig|No)\./gi,
      '$1__DOT__'
    );

    const parts = protectedText.split(/(?<=[.!?])\s+/);
    for (const part of parts) {
      const restored = part.replace(/__DOT__/g, '.').trim();
      if (restored) sentences.push(restored);
    }
  }

  return sentences;
}

export function segmentParagraphs(text = '') {
  const normalized = normalizeText(text);
  return normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Rule-based Named Entity & Key Value Extraction (Dates, Numbers/Currencies, Proper Nouns).
 */
export function extractNamedEntities(text = '') {
  const normalized = normalizeText(text);
  const dates = new Set();
  const numbers = new Set();
  const entities = new Set();

  // Dates: "10 January 2026", "10 January", "January 10, 2026", "2026-01-10", "10/01/2026"
  const datePatterns = [
    /\b\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{2,4})?\b/gi,
    /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:,?\s+\d{2,4})?\b/gi,
    /\b\d{4}-\d{2}-\d{2}\b/g,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
  ];
  for (const rx of datePatterns) {
    const found = normalized.match(rx);
    if (found) found.forEach((m) => dates.add(m.trim()));
  }

  // Numbers, currencies, percentages
  const numMatches = normalized.match(/(?:[$€£₹]\s?)?\b\d+(?:[.,]\d+)*%?\b/g);
  if (numMatches) {
    numMatches.forEach((m) => {
      const clean = m.trim();
      if (clean && !dates.has(clean)) numbers.add(clean);
    });
  }

  // Capitalized multi-word phrases or proper nouns
  const entityMatches = normalized.match(/\b[A-Z][a-zA-Z0-9]+(?:\s+[A-Z][a-zA-Z0-9]+)*\b/g);
  if (entityMatches) {
    entityMatches.forEach((m) => {
      const clean = m.trim();
      if (!STOP_START_WORDS.has(clean) && clean.length > 1 && !dates.has(clean)) {
        entities.add(clean);
      }
    });
  }

  return {
    dates: Array.from(dates),
    numbers: Array.from(numbers),
    entities: Array.from(entities),
  };
}
