import React, { useState } from 'react';
import {
  FileText,
  Camera,
  Trash2,
  FolderOpen,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import FileDropzone from './FileDropzone.jsx';
import CameraCapture from './CameraCapture.jsx';
import { extractDocument } from '../services/documentExtractor.js';
import { formatFileSize } from '../utils/fileValidation.js';

export default function UploadPanel({
  title,
  accent = 'violet',
  docState,
  onChange,
}) {
  const [extracting, setExtracting] = useState(false);
  const [progressInfo, setProgressInfo] = useState(null);
  const [error, setError] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);

  const handleFile = async (file) => {
    setError('');
    setExtracting(true);
    setProgressInfo({ progress: 10, message: `Reading ${file.name}...` });
    try {
      const result = await extractDocument(file, (info) => {
        setProgressInfo(info);
      });
      onChange({
        text: result.text,
        fileName: file.name,
        fileSize: file.size,
        fileType: result.fileType,
        pages: result.pages || [],
        hasPageBoundaries: Boolean(result.hasPageBoundaries),
        boundaryType: result.boundaryType,
      });
    } catch (err) {
      setError(err.message || 'Failed to extract document text.');
    } finally {
      setExtracting(false);
      setProgressInfo(null);
    }
  };

  const handleClear = () => {
    setError('');
    onChange({
      text: '',
      fileName: '',
      fileSize: 0,
      fileType: '',
      pages: [],
      hasPageBoundaries: false,
      boundaryType: 'text',
    });
  };

  const badgeClass =
    accent === 'cyan'
      ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30'
      : 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30';

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${badgeClass}`}>
            {title}
          </span>
          {docState.fileType && (
            <span className="text-xs px-2 py-0.5 rounded-md bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-mono">
              {docState.fileType}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-cyan-400/50 transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            Capture Document
          </button>

          {(docState.fileName || docState.text) && (
            <button
              type="button"
              onClick={handleClear}
              title="Remove file and clear text"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Dropzone */}
      <FileDropzone onFileSelect={handleFile} />

      {/* File info pill */}
      {docState.fileName && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {docState.fileName}
            </span>
            <span className="text-slate-500 dark:text-slate-400 shrink-0">
              ({formatFileSize(docState.fileSize)})
            </span>
          </div>
          {docState.hasPageBoundaries && docState.pages?.length > 0 && (
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-300 shrink-0">
              {docState.pages.length} {docState.boundaryType === 'slide' ? 'slides' : 'pages'}
            </span>
          )}
        </div>
      )}

      {/* Extraction progress */}
      {extracting && (
        <div className="rounded-xl bg-violet-500/10 border border-violet-500/25 p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-violet-600 dark:text-violet-300">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{progressInfo?.message || 'Extracting text...'}</span>
          </div>
          {typeof progressInfo?.progress === 'number' && (
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-200"
                style={{ width: `${progressInfo.progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 flex items-start gap-2 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Text Editor / Paste area */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <FileText className="w-3.5 h-3.5" />
            Extracted / Pasted Text
          </span>
          <label className="inline-flex items-center gap-1 text-violet-500 dark:text-violet-300 hover:underline cursor-pointer">
            <FolderOpen className="w-3.5 h-3.5" />
            Browse
            <input
              type="file"
              accept=".pdf,.docx,.pptx,.txt,.md,.csv,.log,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <textarea
          value={docState.text}
          onChange={(e) =>
            onChange({
              ...docState,
              text: e.target.value,
              pages: [],
              hasPageBoundaries: false,
            })
          }
          rows={9}
          placeholder={`Paste or upload ${title.toLowerCase()} content here...`}
          className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#080c1c] p-3.5 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-y leading-relaxed"
        />
      </div>

      {cameraOpen && (
        <CameraCapture
          targetLabel={title}
          onClose={() => setCameraOpen(false)}
          onTextCaptured={(capturedText) => {
            onChange({
              text: docState.text ? `${docState.text}\n\n${capturedText}` : capturedText,
              fileName: 'Camera OCR Capture',
              fileSize: capturedText.length,
              fileType: 'OCR',
              pages: [],
              hasPageBoundaries: false,
              boundaryType: 'ocr-image',
            });
          }}
        />
      )}
    </div>
  );
}
