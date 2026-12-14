import React, { useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Upload, Copy, Check, Trash2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { copyToClipboard } from '../services/reportGenerator.js';
import { validateCodeFile } from '../utils/fileValidation.js';
import { detectLanguageFromFilename } from '../utils/languageDetection.js';

export default function MonacoPanel({
  title,
  value,
  onChange,
  language,
  onLanguageDetected,
  accent = 'violet',
}) {
  const { theme } = useTheme();
  const fileInputRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState('');

  const handleCopy = async () => {
    if (!value) return;
    await copyToClipboard(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFileUpload = async (file) => {
    setFileError('');
    const check = validateCodeFile(file);
    if (!check.valid) {
      setFileError(check.error);
      return;
    }
    const text = await file.text();
    onChange(text);
    const detected = detectLanguageFromFilename(file.name);
    if (detected && onLanguageDetected) {
      onLanguageDetected(detected);
    }
  };

  const badgeClass =
    accent === 'cyan'
      ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30'
      : 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30';

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-slate-100/60 dark:bg-white/[0.02]">
        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${badgeClass}`}>
          {title}
        </span>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileUpload(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-rose-500/30 text-rose-500 dark:text-rose-300 hover:bg-rose-500/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {fileError && (
        <div className="px-4 py-2 text-xs bg-rose-500/10 text-rose-400 border-b border-rose-500/20">
          {fileError}
        </div>
      )}

      <div className="h-[340px] sm:h-[380px] w-full">
        <Editor
          height="100%"
          language={language}
          value={value}
          onChange={(val) => onChange(val ?? '')}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}
