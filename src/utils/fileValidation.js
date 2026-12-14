export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const DOCUMENT_EXTENSIONS = [
  'pdf',
  'docx',
  'pptx',
  'txt',
  'md',
  'markdown',
  'csv',
  'log',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'bmp',
];

export const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'bmp'];

export const DOCUMENT_MIME_MAP = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'text/plain': 'txt',
  'text/markdown': 'md',
  'text/csv': 'csv',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
};

export function getFileExtension(filename = '') {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateDocumentFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the ${formatFileSize(MAX_FILE_SIZE_BYTES)} limit (${formatFileSize(file.size)}).`,
    };
  }

  const ext = getFileExtension(file.name);
  const mimeExt = DOCUMENT_MIME_MAP[file.type];

  if (!DOCUMENT_EXTENSIONS.includes(ext) && !mimeExt) {
    return {
      valid: false,
      error: `Unsupported file type "${ext || file.type || 'unknown'}". Supported: PDF, DOCX, PPTX, TXT, MD, and images (PNG, JPG, WEBP).`,
    };
  }

  const resolvedType = DOCUMENT_EXTENSIONS.includes(ext) ? ext : mimeExt;
  return {
    valid: true,
    error: null,
    extension: resolvedType,
    isImage: IMAGE_EXTENSIONS.includes(resolvedType),
  };
}

export function validateCodeFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return {
      valid: false,
      error: `Source file exceeds the 5 MB limit (${formatFileSize(file.size)}).`,
    };
  }
  return { valid: true, error: null, extension: getFileExtension(file.name) };
}
