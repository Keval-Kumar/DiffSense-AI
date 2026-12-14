import * as pdfjsLib from 'pdfjs-dist';

let workerConfigured = false;

function ensurePdfWorker() {
  if (workerConfigured) return;
  if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }
  workerConfigured = true;
}

/**
 * Extracts text from a PDF file page-by-page using PDF.js.
 * Preserves original page numbers. If a page yields no text (likely scanned),
 * marks `needsOcr: true` so the caller can optionally run Tesseract OCR.
 */
export async function extractPdfText(arrayBuffer, onProgress) {
  ensurePdfWorker();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const pages = [];
  let totalChars = 0;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Group items by approximate Y position to preserve line breaks
    const lines = [];
    let currentY = null;
    let currentLine = [];

    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const y = Math.round(item.transform[5]);
      if (currentY !== null && Math.abs(y - currentY) > 4) {
        if (currentLine.length) {
          lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
        }
        currentLine = [];
      }
      if (item.str.trim()) {
        currentLine.push(item.str);
      }
      currentY = y;
    }
    if (currentLine.length) {
      lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
    }

    const pageText = lines.filter(Boolean).join('\n');
    totalChars += pageText.length;

    pages.push({
      number: pageNum,
      label: `Page ${pageNum}`,
      text: pageText,
    });

    if (onProgress) {
      onProgress({
        stage: 'pdf',
        progress: Math.round((pageNum / totalPages) * 100),
        message: `Extracted page ${pageNum} of ${totalPages}`,
      });
    }
  }

  const fullText = pages.map((p) => p.text).filter(Boolean).join('\n\n');
  const likelyScanned = totalPages > 0 && totalChars / totalPages < 25;

  return {
    text: fullText,
    pages,
    totalPages,
    boundaryType: 'page',
    hasPageBoundaries: true,
    likelyScanned,
    pdfDocument: pdf,
  };
}

/**
 * Renders PDF pages to canvas and runs OCR for scanned PDFs.
 */
export async function extractScannedPdfWithOcr(pdfDocument, recognizeFn, onProgress) {
  const totalPages = pdfDocument.numPages;
  const pages = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.75 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;

    if (onProgress) {
      onProgress({
        stage: 'ocr',
        progress: Math.round(((pageNum - 0.5) / totalPages) * 100),
        message: `Running OCR on scanned PDF page ${pageNum} of ${totalPages}...`,
      });
    }

    const ocrText = await recognizeFn(canvas);
    pages.push({
      number: pageNum,
      label: `Page ${pageNum} (OCR)`,
      text: ocrText.trim(),
    });
  }

  return {
    text: pages.map((p) => p.text).filter(Boolean).join('\n\n'),
    pages,
    totalPages,
    boundaryType: 'page',
    hasPageBoundaries: true,
    usedOcr: true,
  };
}
