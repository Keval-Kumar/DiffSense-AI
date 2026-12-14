import { validateDocumentFile, IMAGE_EXTENSIONS } from '../utils/fileValidation.js';
import { extractPdfText, extractScannedPdfWithOcr } from './pdfExtractor.js';
import { extractDocxText } from './docxExtractor.js';
import { extractPptxText } from './pptxExtractor.js';
import { recognizeImageText } from './ocrService.js';

/**
 * Unified browser-side document text extraction service.
 * Supports PDF (with scanned OCR fallback), DOCX, PPTX, TXT, MD, CSV, LOG, and Images (OCR).
 */
export async function extractDocument(file, onProgress) {
  const validation = validateDocumentFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const { extension, isImage } = validation;

  if (isImage || IMAGE_EXTENSIONS.includes(extension)) {
    if (onProgress) {
      onProgress({ stage: 'ocr', progress: 5, message: 'Initializing OCR engine...' });
    }
    const text = await recognizeImageText(file, onProgress);
    return {
      text: text.trim(),
      pages: [],
      boundaryType: 'ocr-image',
      hasPageBoundaries: false,
      usedOcr: true,
      fileType: extension.toUpperCase(),
    };
  }

  if (extension === 'pdf') {
    const buffer = await file.arrayBuffer();
    const pdfResult = await extractPdfText(buffer, onProgress);

    if (pdfResult.likelyScanned && typeof document !== 'undefined') {
      if (onProgress) {
        onProgress({
          stage: 'ocr',
          progress: 10,
          message: 'Scanned PDF detected. Running OCR fallback...',
        });
      }
      const ocrResult = await extractScannedPdfWithOcr(
        pdfResult.pdfDocument,
        (canvas) => recognizeImageText(canvas),
        onProgress
      );
      return {
        ...ocrResult,
        fileType: 'PDF (OCR)',
      };
    }

    return {
      text: pdfResult.text,
      pages: pdfResult.pages,
      totalPages: pdfResult.totalPages,
      boundaryType: 'page',
      hasPageBoundaries: true,
      usedOcr: false,
      fileType: 'PDF',
    };
  }

  if (extension === 'docx') {
    if (onProgress) {
      onProgress({ stage: 'docx', progress: 30, message: 'Extracting DOCX paragraphs...' });
    }
    const buffer = await file.arrayBuffer();
    const docxResult = await extractDocxText(buffer);
    if (onProgress) {
      onProgress({ stage: 'docx', progress: 100, message: 'DOCX extraction complete' });
    }
    return {
      ...docxResult,
      fileType: 'DOCX',
    };
  }

  if (extension === 'pptx') {
    const buffer = await file.arrayBuffer();
    const pptxResult = await extractPptxText(buffer, onProgress);
    return {
      ...pptxResult,
      fileType: 'PPTX',
    };
  }

  // Plain text formats: txt, md, markdown, csv, log
  const text = await file.text();
  if (onProgress) {
    onProgress({ stage: 'text', progress: 100, message: 'Text file loaded' });
  }
  return {
    text: text.replace(/\r\n?/g, '\n'),
    pages: [],
    boundaryType: 'paragraph',
    hasPageBoundaries: false,
    usedOcr: false,
    fileType: extension.toUpperCase(),
  };
}
