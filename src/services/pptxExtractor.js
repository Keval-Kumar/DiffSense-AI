import JSZip from 'jszip';

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function extractTextFromSlideXml(xmlString) {
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'application/xml');
    const paragraphs = Array.from(doc.getElementsByTagName('a:p'));
    if (paragraphs.length > 0) {
      const lines = paragraphs
        .map((p) => {
          const runs = Array.from(p.getElementsByTagName('a:t'));
          return runs.map((r) => r.textContent || '').join('').trim();
        })
        .filter(Boolean);
      return lines.join('\n');
    }
    const allTexts = Array.from(doc.getElementsByTagName('a:t'));
    return allTexts.map((t) => t.textContent || '').join(' ').trim();
  }

  // Fallback for Node.js test environments without DOMParser
  const paragraphBlocks = xmlString.match(/<a:p[\s\S]*?<\/a:p>/g) || [];
  if (paragraphBlocks.length > 0) {
    return paragraphBlocks
      .map((block) => {
        const matches = [...block.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)];
        return matches.map((m) => decodeXmlEntities(m[1])).join('').trim();
      })
      .filter(Boolean)
      .join('\n');
  }
  const matches = [...xmlString.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)];
  return matches.map((m) => decodeXmlEntities(m[1])).join(' ').trim();
}

/**
 * Extracts slide-by-slide text from a .pptx ArrayBuffer using JSZip.
 */
export async function extractPptxText(arrayBuffer, onProgress) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const slidePaths = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml/i)[1], 10);
      const numB = parseInt(b.match(/slide(\d+)\.xml/i)[1], 10);
      return numA - numB;
    });

  if (slidePaths.length === 0) {
    throw new Error('No slides found in this PowerPoint (.pptx) file.');
  }

  const pages = [];
  for (let i = 0; i < slidePaths.length; i++) {
    const path = slidePaths[i];
    const slideNum = parseInt(path.match(/slide(\d+)\.xml/i)[1], 10);
    const xml = await zip.files[path].async('string');
    const slideText = extractTextFromSlideXml(xml);

    pages.push({
      number: slideNum,
      label: `Slide ${slideNum}`,
      text: slideText,
    });

    if (onProgress) {
      onProgress({
        stage: 'pptx',
        progress: Math.round(((i + 1) / slidePaths.length) * 100),
        message: `Extracted Slide ${slideNum} of ${slidePaths.length}`,
      });
    }
  }

  return {
    text: pages.map((p) => p.text).filter(Boolean).join('\n\n'),
    pages,
    totalPages: pages.length,
    boundaryType: 'slide',
    hasPageBoundaries: true,
  };
}
