import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GitCompareArrows,
  Download,
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  FileText,
  Sparkles,
} from 'lucide-react';
import UploadPanel from '../components/UploadPanel.jsx';
import ComparisonStats from '../components/ComparisonStats.jsx';
import DiffViewer from '../components/DiffViewer.jsx';
import LoadingAnimation from '../components/LoadingAnimation.jsx';
import {
  compareDocumentText,
  compareDocumentsByPages,
} from '../services/textDiff.js';
import { analyzeSemanticSimilarity } from '../services/similarityService.js';
import {
  generateDocumentReport,
  downloadTextFile,
  copyToClipboard,
} from '../services/reportGenerator.js';

const EMPTY_DOC = {
  text: '',
  fileName: '',
  fileSize: 0,
  fileType: '',
  pages: [],
  hasPageBoundaries: false,
  boundaryType: 'text',
};

export default function DocumentCompare() {
  const [originalDoc, setOriginalDoc] = useState(EMPTY_DOC);
  const [updatedDoc, setUpdatedDoc] = useState(EMPTY_DOC);
  const [result, setResult] = useState(null);
  const [pageResults, setPageResults] = useState(null);
  const [semanticInfo, setSemanticInfo] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('full'); // 'full' | 'pages'

  const canPageCompare =
    originalDoc.hasPageBoundaries &&
    updatedDoc.hasPageBoundaries &&
    originalDoc.pages?.length > 0 &&
    updatedDoc.pages?.length > 0;

  const handleCompare = async () => {
    setError('');
    if (!originalDoc.text.trim() || !updatedDoc.text.trim()) {
      setError('Please provide text or upload a supported file in both Original and Updated panels before comparing.');
      return;
    }

    setComparing(true);
    try {
      // Yield briefly to allow UI loading state to paint smoothly
      await new Promise((r) => setTimeout(r, 60));

      const comparison = compareDocumentText(originalDoc.text, updatedDoc.text);
      setResult(comparison);

      if (canPageCompare) {
        const paged = compareDocumentsByPages(originalDoc.pages, updatedDoc.pages);
        setPageResults(paged);
      } else {
        setPageResults(null);
        setViewMode('full');
      }

      const semantic = await analyzeSemanticSimilarity(
        originalDoc.text,
        updatedDoc.text
      );
      setSemanticInfo(semantic);
    } catch (err) {
      setError(`Comparison failed: ${err.message}`);
    } finally {
      setComparing(false);
    }
  };

  const handleReset = () => {
    setOriginalDoc(EMPTY_DOC);
    setUpdatedDoc(EMPTY_DOC);
    setResult(null);
    setPageResults(null);
    setSemanticInfo(null);
    setError('');
    setViewMode('full');
  };

  const handleLoadSample = () => {
    setError('');
    setOriginalDoc({
      ...EMPTY_DOC,
      fileName: 'Project_Proposal_v1.txt',
      fileType: 'SAMPLE',
      text: `DiffSense AI Project Proposal\nSubmission Date: 10 January 2026\n\nThe system processes uploaded PDF, Word, and PowerPoint files locally in the browser. It extracts text and computes exact word-level differences.\n\nBudget estimate: $1,200 for cloud hosting.`,
    });
    setUpdatedDoc({
      ...EMPTY_DOC,
      fileName: 'Project_Proposal_v2.txt',
      fileType: 'SAMPLE',
      text: `DiffSense AI Project Proposal\nSubmission Date: 15 January 2026\n\nThe system processes uploaded PDF, Word, PowerPoint, and scanned image files locally in the browser using Tesseract OCR. It extracts text and computes exact sentence and word-level differences.\n\nBudget estimate: $950 for Netlify deployment.`,
    });
  };

  const handleCopySummary = async () => {
    if (!result) return;
    await copyToClipboard(result.summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const report = generateDocumentReport(result, {
      originalName: originalDoc.fileName || 'Original Text',
      updatedName: updatedDoc.fileName || 'Updated Text',
    });
    downloadTextFile('diffsense-document-report.txt', report);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4"
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300">
            <FileText className="w-3.5 h-3.5" />
            Engine A • NLP Document &amp; OCR Studio
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Document Comparison Studio
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Compare two documents and discover exactly what changed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium glass-card glass-card-hover text-slate-700 dark:text-slate-200"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Load Sample Docs
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-white/5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </motion.div>

      {/* Two Input Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UploadPanel
          title="Original Document"
          accent="violet"
          docState={originalDoc}
          onChange={setOriginalDoc}
        />
        <UploadPanel
          title="Updated Document"
          accent="cyan"
          docState={updatedDoc}
          onChange={setUpdatedDoc}
        />
      </div>

      {/* Validation / Error */}
      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-center gap-3 text-sm text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Primary Compare CTA */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleCompare}
          disabled={comparing}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-glow-violet transition-all active:scale-[0.98] disabled:opacity-60"
        >
          <GitCompareArrows className="w-5 h-5" />
          {comparing ? 'Comparing Documents...' : 'Compare Documents'}
        </button>
      </div>

      {comparing && (
        <LoadingAnimation message="Aligning sentences, extracting entities, and computing similarity..." />
      )}

      {/* Results Section */}
      {result && !comparing && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Summary Banner + Actions */}
          <div className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-violet-500/25">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
                Comparison Summary
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {result.summaryText}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {canPageCompare && (
                <div className="inline-flex rounded-xl border border-slate-300 dark:border-white/15 p-0.5 bg-slate-100 dark:bg-white/5">
                  <button
                    type="button"
                    onClick={() => setViewMode('full')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === 'full'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Full Document
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('pages')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === 'pages'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {originalDoc.boundaryType === 'slide' ? 'Slide-by-Slide' : 'Page-by-Page'}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Summary'}
              </button>

              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report
              </button>
            </div>
          </div>

          <ComparisonStats
            stats={result.stats}
            mode="document"
            entityChanges={result.entityChanges}
            semanticInfo={semanticInfo}
          />

          <DiffViewer
            result={result}
            pageResults={viewMode === 'pages' ? pageResults : null}
            boundaryLabel={originalDoc.boundaryType === 'slide' ? 'Slide' : 'Page'}
          />
        </motion.div>
      )}
    </div>
  );
}
