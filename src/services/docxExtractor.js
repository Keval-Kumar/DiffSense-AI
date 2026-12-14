import mammoth from 'mammoth';

/**
 * Extracts raw text and paragraph structure from a .docx ArrayBuffer.
 * Note: DOCX files are flow-based and do not store fixed page boundaries;
 * we preserve paragraph positions instead of fabricating page numbers.
 */
export async function extractDocxText(arrayBuffer) {
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawText = (result.value || '').replace(/\r\n?/g, '\n');
  const paragraphs = rawText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    text: paragraphs.join('\n\n'),
    pages: [],
    paragraphs: paragraphs.map((p, idx) => ({
      number: idx + 1,
      label: `Paragraph ${idx + 1}`,
      text: p,
    })),
    boundaryType: 'paragraph',
    hasPageBoundaries: false,
    warnings: result.messages || [],
  };
}
