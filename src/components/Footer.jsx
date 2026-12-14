import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, ShieldCheck, Cpu, FileText, Code2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#050814]/90 backdrop-blur-lg mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                <GitCompareArrows className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
                DiffSense <span className="gradient-text-light">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Intelligent Document &amp; Universal Code Difference Analyzer. Built with NLP text
              normalization, sentence alignment, OCR extraction, and character-level diffing.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                Local Browser Processing
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20">
                <Cpu className="w-3.5 h-3.5" />
                Zero Data Retention
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white mb-3">
              Workspaces
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/documents" className="hover:text-violet-500 transition-colors inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Document Compare
                </Link>
              </li>
              <li>
                <Link to="/code" className="hover:text-cyan-400 transition-colors inline-flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5" />
                  Code Compare
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-violet-500 transition-colors">
                  Overview
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white mb-3">
              Supported Formats
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="text-slate-800 dark:text-slate-200">Documents:</strong> PDF, DOCX, PPTX, TXT, MD, CSV, PNG/JPG (OCR)
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-2">
              <strong className="text-slate-800 dark:text-slate-200">Code:</strong> Python, Java, C/C++, JS/TS, Go, Rust, SQL, HTML/CSS &amp; 12+ more
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} DiffSense AI. Final-Year CSE (Data Science) Project.</p>
          <p>Exact &amp; structural comparison engine • Deployable on Netlify</p>
        </div>
      </div>
    </footer>
  );
}
