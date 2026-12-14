import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export default function FileDropzone({
  onFileSelect,
  accept = '.pdf,.docx,.pptx,.txt,.md,.csv,.log,.png,.jpg,.jpeg,.webp',
  label = 'Drag & drop your file here',
  sublabel = 'PDF, DOCX, PPTX, TXT, MD, or Image (OCR)',
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
      }}
      className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-all duration-200 ${
        dragging
          ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
          : 'border-slate-300 dark:border-white/15 hover:border-violet-400/60 hover:bg-violet-500/5'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelect(file);
          e.target.value = '';
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center text-violet-500 dark:text-violet-300">
          <UploadCloud className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{sublabel} • Browse files</p>
      </div>
    </div>
  );
}
