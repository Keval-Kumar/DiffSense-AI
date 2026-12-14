import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Code2,
  Sparkles,
  ScanText,
  Columns2,
  Download,
  UploadCloud,
  GitCompareArrows,
  CheckCircle2,
  ArrowRight,
  Cpu,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

const Hero3D = lazy(() => import('../components/Hero3D.jsx'));

const STATS = [
  { value: '7+', label: 'Document Formats', sub: 'PDF, DOCX, PPTX, TXT, MD, Images' },
  { value: '22+', label: 'Programming Languages', sub: 'Python, Java, C++, JS, Rust, Go...' },
  { value: '2 Engines', label: 'Comparison Modes', sub: 'Document NLP & Universal Code' },
  { value: '100%', label: 'Local & Instant', sub: 'Browser-side privacy-first diffing' },
];

const FEATURES = [
  {
    title: 'Intelligent Document Comparison',
    desc: 'Sentence-level alignment with NLP normalization, word-level diffing, and rule-based entity tracking for dates and numbers.',
    icon: FileText,
    accent: 'from-violet-500 to-indigo-500',
  },
  {
    title: 'Universal Code Comparison',
    desc: 'Language-independent line and character-level diffing across 22+ languages with Monaco Editor syntax highlighting.',
    icon: Code2,
    accent: 'from-cyan-500 to-blue-500',
  },
  {
    title: 'Precise Difference Highlighting',
    desc: 'Clear red removals, green additions, and amber character-level token modifications with zero visual ambiguity.',
    icon: Sparkles,
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'OCR-Based Document Extraction',
    desc: 'Extract text from scanned PDFs, uploaded images, or live camera captures directly in the browser using Tesseract.js.',
    icon: ScanText,
    accent: 'from-amber-500 to-orange-500',
  },
  {
    title: 'Side-by-Side Comparison',
    desc: 'Inspect synchronized original and updated panels side by side, or switch to unified diff view for compact code reviews.',
    icon: Columns2,
    accent: 'from-pink-500 to-rose-500',
  },
  {
    title: 'Downloadable Reports',
    desc: 'Export structured .txt comparison summaries, unified .diff patches, or copy results to your clipboard in one click.',
    icon: Download,
    accent: 'from-violet-500 to-cyan-500',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Upload or paste',
    desc: 'Drop PDF, Word, PowerPoint, Markdown, or source code files—or capture a physical document via camera OCR.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Compare both versions',
    desc: 'Our NLP alignment and universal character-level diff engines analyze every line, sentence, and token locally.',
    icon: GitCompareArrows,
  },
  {
    step: '03',
    title: 'Discover every difference',
    desc: 'Navigate additions, removals, and modifications interactively, inspect similarity metrics, and export your report.',
    icon: CheckCircle2,
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-grid-pattern opacity-60 dark:opacity-100" />
      <div className="pointer-events-none absolute -top-40 left-1/4 w-96 h-96 rounded-full bg-violet-600/20 blur-[120px] -z-10" />
      <div className="pointer-events-none absolute top-40 right-1/4 w-96 h-96 rounded-full bg-cyan-500/15 blur-[120px] -z-10" />

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              NLP Document Analysis &amp; Universal Code Diffing
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Every Difference.{' '}
              <span className="gradient-text-light">Clearly Discovered.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Compare documents, reports, presentations and source code with intelligent precision.
              Find every addition, removal and mismatch in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/documents"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 shadow-glow-violet transition-all active:scale-[0.98]"
              >
                <FileText className="w-4 h-4" />
                Compare Documents
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/code"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold glass-card glass-card-hover text-slate-800 dark:text-white"
              >
                <Code2 className="w-4 h-4 text-cyan-400" />
                Compare Code
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                No server uploads required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-violet-400" />
                Built-in Tesseract OCR
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <ErrorBoundary
              fallback={
                <div className="w-full h-[360px] sm:h-[440px] rounded-3xl glass-card flex items-center justify-center p-8 border border-violet-500/20">
                  <div className="grid grid-cols-2 gap-6 w-full max-w-md">
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-2">
                      <div className="h-2.5 w-20 rounded bg-slate-500/40" />
                      <div className="h-2.5 w-full rounded bg-rose-500/60" />
                      <div className="h-2.5 w-3/4 rounded bg-slate-500/40" />
                    </div>
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
                      <div className="h-2.5 w-20 rounded bg-slate-500/40" />
                      <div className="h-2.5 w-full rounded bg-emerald-500/60" />
                      <div className="h-2.5 w-3/4 rounded bg-slate-500/40" />
                    </div>
                  </div>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="w-full h-[360px] sm:h-[440px] rounded-3xl glass-card flex items-center justify-center text-sm text-slate-400">
                    Loading 3D workspace...
                  </div>
                }
              >
                <Hero3D />
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </div>
      </section>

      {/* ANIMATED STATISTICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: idx * 0.08 }}
              className="glass-card glass-card-hover rounded-2xl p-5"
            >
              <div className="font-display text-3xl sm:text-4xl font-bold gradient-text-light">
                {stat.value}
              </div>
              <div className="mt-1 font-semibold text-sm text-slate-900 dark:text-white">
                {stat.label}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {stat.sub}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
            Capabilities
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Engineered for Precision &amp; Clarity
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Two specialized comparison engines built into one unified, privacy-first platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col gap-4"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feat.accent} p-[1px]`}
                >
                  <div className="w-full h-full rounded-[11px] bg-white dark:bg-[#0b1024] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-violet-500 dark:text-cyan-300" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* THREE-STEP WORKFLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-violet-500/20">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500 dark:text-violet-300">
              Workflow
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Three Steps to Complete Clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300">
                      STEP {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-card rounded-3xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              About DiffSense AI
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              NLP-Driven Text Alignment &amp; Transparent Exact Diffing
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Developed as a final-year CSE (Data Science) project, DiffSense AI combines Unicode
              normalization, sentence segmentation, token frequency cosine similarity, and
              rule-based named entity tracking for documents alongside a language-independent
              line and character diff engine for source code.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              All core extraction and comparison runs directly in your browser. DiffSense AI
              reports exact textual and structural differences—never fabricating AI scores or
              claiming to detect runtime logic bugs.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/documents"
              className="flex items-center justify-between px-5 py-4 rounded-2xl bg-gradient-to-r from-violet-600/20 to-indigo-600/10 border border-violet-500/30 hover:border-violet-400 transition-colors"
            >
              <div>
                <div className="font-display font-semibold text-slate-900 dark:text-white">
                  Launch Document Studio
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  PDF, DOCX, PPTX, MD &amp; Camera OCR
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-violet-400" />
            </Link>
            <Link
              to="/code"
              className="flex items-center justify-between px-5 py-4 rounded-2xl bg-gradient-to-r from-cyan-500/20 to-blue-500/10 border border-cyan-500/30 hover:border-cyan-400 transition-colors"
            >
              <div>
                <div className="font-display font-semibold text-slate-900 dark:text-white">
                  Launch Code Studio
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  22+ Languages • Monaco Editor • .diff Export
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-cyan-400" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
