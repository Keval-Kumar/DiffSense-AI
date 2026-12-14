/**
 * Runs Tesseract.js OCR on an Image, Canvas, Blob, or File.
 * Dynamically imports tesseract.js so it loads on demand and works cleanly in both Vite dev & prod.
 */
export async function recognizeImageText(imageSource, onProgress) {
  const mod = await import('tesseract.js');
  const createWorker = mod.createWorker || mod.default?.createWorker;
  if (!createWorker) {
    throw new Error('Failed to load Tesseract OCR createWorker.');
  }

  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (onProgress && m.status === 'recognizing text') {
        onProgress({
          stage: 'ocr',
          progress: Math.round((m.progress || 0) * 100),
          message: `OCR recognizing text (${Math.round((m.progress || 0) * 100)}%)...`,
        });
      }
    },
  });

  try {
    const { data } = await worker.recognize(imageSource);
    return data?.text || '';
  } finally {
    await worker.terminate();
  }
}
