import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  GitCompareArrows,
  ArrowLeftRight,
  Download,
  Copy,
  Check,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Filter,
  Columns2,
  AlignJustify,
  AlertCircle,
} from 'lucide-react';
import MonacoPanel from '../components/MonacoPanel.jsx';
import ComparisonStats from '../components/ComparisonStats.jsx';
import { SUPPORTED_LANGUAGES, CODE_SAMPLES } from '../utils/languageDetection.js';
import { compareCode } from '../services/codeDiff.js';
import {
  generateCodeReport,
  downloadTextFile,
  copyToClipboard,
} from '../services/reportGenerator.js';

export default function CodeCompare() {
  const [language, setLanguage] = useState('python');
  const [originalCode, setOriginalCode] = useState(CODE_SAMPLES.python.original);
  const [updatedCode, setUpdatedCode] = useState(CODE_SAMPLES.python.updated);
  const [result, setResult] = useState(null);
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'unified'
  const [filter, setFilter] = useState('all'); // 'all' | 'added' | 'removed' | 'modified'
  const [activeChangeCursor, setActiveChangeCursor] = useState(0);
  const [copiedDiff, setCopiedDiff] = useState(false);
  const [error, setError] = useState('');
  const rowRefs = useRef({});

  const handleCompare = () => {
    setError('');
    if (!originalCode && !updatedCode) {
      setError('Please enter or upload source code in at least one editor before comparing.');
      return;
    }
    const res = compareCode(originalCode, updatedCode, {
      filename: `source.${language}`,
      language,
    });
    setResult(res);
    setActiveChangeCursor(0);
  };

  const handleSwap = () => {
    setOriginalCode(updatedCode);
    setUpdatedCode(originalCode);
    setResult(null);
  };

  const handleReset = () => {
    setOriginalCode('');
    setUpdatedCode('');
    setResult(null);
    setError('');
  };

  const handleSampleChange = (sampleKey) => {
    const sample = CODE_SAMPLES[sampleKey];
    if (!sample) return;
    setLanguage(sample.language);
    setOriginalCode(sample.original);
    setUpdatedCode(sample.updated);
    setResult(null);
  };

  const filteredRows = useMemo(() => {
    if (!result?.rows) return [];
    if (filter === 'all') return result.rows;
    return result.rows.filter((r) => r.type === filter);
  }, [result, filter]);

  const changeRows = useMemo(
    () => filteredRows.filter((r) => r.type !== 'unchanged'),
    [filteredRows]
  );

  const jumpToChange = (nextIdx) => {
    if (changeRows.length === 0) return;
    const wrapped = (nextIdx + changeRows.length) % changeRows.length;
    setActiveChangeCursor(wrapped);
    const el = rowRefs.current[changeRows[wrapped].id];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCopyUnified = async () => {
    if (!result?.unifiedDiff) return;
    await copyToClipboard(result.unifiedDiff);
    setCopiedDiff(true);
    setTimeout(() => setCopiedDiff(false), 1800);
  };

  const handleDownloadPatch = () => {
    if (!result?.unifiedDiff) return;
    downloadTextFile('diffsense-changes.diff', result.unifiedDiff);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const report = generateCodeReport(result, { language });
    downloadTextFile('diffsense-code-report.txt', report);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-300">
            <Code2 className="w-3.5 h-3.5" />
            Engine B • Universal Code Comparison Studio
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Code Comparison Studio
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Find every line, character and token that differs between two versions of your code.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select programming language"
            className="text-xs font-medium rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0d1226] text-slate-800 dark:text-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>

          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) handleSampleChange(e.target.value);
              e.target.value = '';
            }}
            aria-label="Load sample code"
            className="text-xs font-medium rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0d1226] text-slate-800 dark:text-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          >
            <option value="" disabled>
              Sample Code...
            </option>
            {Object.entries(CODE_SAMPLES).map(([key, sample]) => (
              <option key={key} value={key}>
                {sample.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            Swap
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </motion.div>

      {/* Two Monaco Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonacoPanel
          title="Your Original Code"
          accent="violet"
          language={language}
          value={originalCode}
          onChange={setOriginalCode}
          onLanguageDetected={setLanguage}
        />
        <MonacoPanel
          title="Updated / Reference Code"
          accent="cyan"
          language={language}
          value={updatedCode}
          onChange={setUpdatedCode}
          onLanguageDetected={setLanguage}
        />
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-center gap-3 text-sm text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Compare CTA */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleCompare}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-glow-cyan transition-all active:scale-[0.98]"
        >
          <GitCompareArrows className="w-5 h-5" />
          Compare Code
        </button>
      </div>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Explanation + Export Actions */}
          <div className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-cyan-500/25">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
                Textual &amp; Structural Change Summary
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {result.explanation}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyUnified}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                {copiedDiff ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedDiff ? 'Copied Diff' : 'Copy Unified Diff'}
              </button>
              <button
                type="button"
                onClick={handleDownloadPatch}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/20"
              >
                <Download className="w-3.5 h-3.5" />
                Download .diff
              </button>
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500"
              >
                <Download className="w-3.5 h-3.5" />
                Download TXT Report
              </button>
            </div>
          </div>

          <ComparisonStats stats={result.stats} mode="code" />

          {/* Diff Viewer */}
          <div className="glass-card rounded-2xl overflow-hidden">
            {/* Toolbar */}
            <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 bg-slate-100/60 dark:bg-white/[0.02]">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-xl border border-slate-300 dark:border-white/15 p-0.5 bg-white dark:bg-[#0b1024]">
                  <button
                    type="button"
                    onClick={() => setViewMode('split')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === 'split'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    Side-by-Side
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('unified')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === 'unified'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <AlignJustify className="w-3.5 h-3.5" />
                    Unified Diff
                  </button>
                </div>

                {viewMode === 'split' && (
                  <div className="inline-flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-violet-400" />
                    <select
                      value={filter}
                      onChange={(e) => {
                        setFilter(e.target.value);
                        setActiveChangeCursor(0);
                      }}
                      className="text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0b1024] text-slate-800 dark:text-slate-200 px-2.5 py-1.5"
                    >
                      <option value="all">All Changes</option>
                      <option value="added">Added Lines</option>
                      <option value="removed">Removed Lines</option>
                      <option value="modified">Modified Lines</option>
                    </select>
                  </div>
                )}
              </div>

              {viewMode === 'split' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {changeRows.length > 0
                      ? `Diff ${activeChangeCursor + 1} of ${changeRows.length}`
                      : '0 differences'}
                  </span>
                  <button
                    type="button"
                    disabled={changeRows.length === 0}
                    onClick={() => jumpToChange(activeChangeCursor - 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-white/15 disabled:opacity-40"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={changeRows.length === 0}
                    onClick={() => jumpToChange(activeChangeCursor + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-white/15 disabled:opacity-40"
                  >
                    Next
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {viewMode === 'unified' ? (
              <pre className="p-4 text-xs font-mono overflow-x-auto max-h-[600px] bg-slate-50 dark:bg-[#080c1c] leading-relaxed">
                {result.unifiedDiff.split('\n').map((line, i) => {
                  let cls = 'text-slate-700 dark:text-slate-300';
                  if (line.startsWith('+') && !line.startsWith('+++')) {
                    cls = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 block';
                  } else if (line.startsWith('-') && !line.startsWith('---')) {
                    cls = 'bg-rose-500/15 text-rose-700 dark:text-rose-300 block';
                  } else if (line.startsWith('@@')) {
                    cls = 'text-cyan-600 dark:text-cyan-400 font-semibold block';
                  }
                  return (
                    <span key={i} className={`${cls} px-2`}>
                      {line || ' '}
                      {'\n'}
                    </span>
                  );
                })}
              </pre>
            ) : (
              <div className="overflow-x-auto max-h-[600px] divide-y divide-slate-200/70 dark:divide-white/[0.05] font-mono text-xs">
                {filteredRows.length === 0 ? (
                  <div className="p-8 text-center text-sm font-sans text-slate-500">
                    No lines match the selected filter.
                  </div>
                ) : (
                  filteredRows.map((row) => {
                    const isActive = changeRows[activeChangeCursor]?.id === row.id;
                    const leftBg =
                      row.type === 'removed'
                        ? 'bg-rose-500/15'
                        : row.type === 'modified'
                        ? 'bg-amber-500/10'
                        : '';
                    const rightBg =
                      row.type === 'added'
                        ? 'bg-emerald-500/15'
                        : row.type === 'modified'
                        ? 'bg-amber-500/10'
                        : '';

                    return (
                      <div
                        key={row.id}
                        ref={(el) => {
                          rowRefs.current[row.id] = el;
                        }}
                        className={`grid grid-cols-1 md:grid-cols-2 ${
                          isActive ? 'ring-2 ring-inset ring-cyan-400/70' : ''
                        }`}
                      >
                        {/* Left Line */}
                        <div
                          className={`flex items-stretch md:border-r border-slate-200/70 dark:border-white/[0.06] ${leftBg}`}
                        >
                          <span className="w-11 shrink-0 select-none text-right pr-2.5 py-1.5 text-slate-400 dark:text-slate-500 border-r border-slate-200/70 dark:border-white/[0.05]">
                            {row.originalLine ?? ''}
                          </span>
                          <pre className="py-1.5 px-3 whitespace-pre overflow-x-auto flex-1 text-slate-800 dark:text-slate-200">
                            {row.type === 'modified' && row.charDiff
                              ? row.charDiff.map((part, idx) => {
                                  if (part.added) return null;
                                  if (part.removed) {
                                    return (
                                      <span
                                        key={idx}
                                        className="bg-rose-500/35 text-rose-950 dark:text-rose-100 rounded-sm"
                                      >
                                        {part.value}
                                      </span>
                                    );
                                  }
                                  return <span key={idx}>{part.value}</span>;
                                })
                              : row.originalContent ?? ''}
                          </pre>
                        </div>

                        {/* Right Line */}
                        <div className={`flex items-stretch ${rightBg}`}>
                          <span className="w-11 shrink-0 select-none text-right pr-2.5 py-1.5 text-slate-400 dark:text-slate-500 border-r border-slate-200/70 dark:border-white/[0.05]">
                            {row.updatedLine ?? ''}
                          </span>
                          <pre className="py-1.5 px-3 whitespace-pre overflow-x-auto flex-1 text-slate-800 dark:text-slate-200">
                            {row.type === 'modified' && row.charDiff
                              ? row.charDiff.map((part, idx) => {
                                  if (part.removed) return null;
                                  if (part.added) {
                                    return (
                                      <span
                                        key={idx}
                                        className="bg-emerald-500/35 text-emerald-950 dark:text-emerald-100 rounded-sm"
                                      >
                                        {part.value}
                                      </span>
                                    );
                                  }
                                  return <span key={idx}>{part.value}</span>;
                                })
                              : row.updatedContent ?? ''}
                          </pre>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
