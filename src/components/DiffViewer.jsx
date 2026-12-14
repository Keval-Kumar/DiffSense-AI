import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Filter,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function DiffViewer({
  result,
  pageResults = null,
  boundaryLabel = 'Page',
}) {
  const [filter, setFilter] = useState('all');
  const [activeChangeCursor, setActiveChangeCursor] = useState(0);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const rowRefs = useRef({});

  const currentView = useMemo(() => {
    if (pageResults && pageResults.length > 0) {
      return pageResults[activePageIndex] || pageResults[0];
    }
    return result;
  }, [pageResults, activePageIndex, result]);

  const filteredRows = useMemo(() => {
    if (!currentView?.rows) return [];
    if (filter === 'all') return currentView.rows;
    return currentView.rows.filter((r) => r.type === filter);
  }, [currentView, filter]);

  const changeRows = useMemo(
    () => filteredRows.filter((r) => r.type !== 'unchanged'),
    [filteredRows]
  );

  const jumpToChange = (nextIdx) => {
    if (changeRows.length === 0) return;
    const wrapped = (nextIdx + changeRows.length) % changeRows.length;
    setActiveChangeCursor(wrapped);
    const targetRow = changeRows[wrapped];
    const el = rowRefs.current[targetRow.id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 bg-slate-100/60 dark:bg-white/[0.02]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Filter className="w-3.5 h-3.5 text-violet-400" />
            <span>Filter:</span>
          </div>
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setActiveChangeCursor(0);
            }}
            className="text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0b1024] text-slate-800 dark:text-slate-200 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          >
            <option value="all">All Changes</option>
            <option value="removed">Removals</option>
            <option value="added">Additions</option>
            <option value="modified">Modified</option>
            <option value="unchanged">Unchanged</option>
          </select>

          {pageResults && pageResults.length > 0 && (
            <div className="inline-flex items-center gap-1.5 ml-2 pl-2 border-l border-slate-300 dark:border-white/15">
              <button
                type="button"
                disabled={activePageIndex === 0}
                onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                className="p-1 rounded-md border border-slate-300 dark:border-white/15 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                {boundaryLabel} {activePageIndex + 1} / {pageResults.length}
              </span>
              <button
                type="button"
                disabled={activePageIndex >= pageResults.length - 1}
                onClick={() =>
                  setActivePageIndex((i) => Math.min(pageResults.length - 1, i + 1))
                }
                className="p-1 rounded-md border border-slate-300 dark:border-white/15 disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Change navigation */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {changeRows.length > 0
              ? `Change ${activeChangeCursor + 1} of ${changeRows.length}`
              : '0 differences in view'}
          </span>
          <button
            type="button"
            disabled={changeRows.length === 0}
            onClick={() => jumpToChange(activeChangeCursor - 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronUp className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={changeRows.length === 0}
            onClick={() => jumpToChange(activeChangeCursor + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/60 dark:hover:bg-white/10 disabled:opacity-40"
          >
            Next
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Column Headers */}
      <div className="hidden md:grid grid-cols-2 border-b border-slate-200/80 dark:border-white/10 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#080c1c]">
        <div className="px-4 py-2.5 border-r border-slate-200/80 dark:border-white/10">
          Original Document (Removals in Red)
        </div>
        <div className="px-4 py-2.5">
          Updated Document (Additions in Green)
        </div>
      </div>

      {/* Diff Rows */}
      <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06] max-h-[600px] overflow-y-auto">
        {filteredRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No segments match the selected filter.
          </div>
        ) : (
          filteredRows.map((row) => {
            const isActiveChange =
              changeRows[activeChangeCursor]?.id === row.id;

            const leftBg =
              row.type === 'removed'
                ? 'bg-rose-500/12 dark:bg-rose-500/15'
                : row.type === 'modified'
                ? 'bg-amber-500/10 dark:bg-amber-500/10'
                : '';

            const rightBg =
              row.type === 'added'
                ? 'bg-emerald-500/12 dark:bg-emerald-500/15'
                : row.type === 'modified'
                ? 'bg-amber-500/10 dark:bg-amber-500/10'
                : '';

            return (
              <div
                key={row.id}
                ref={(el) => {
                  rowRefs.current[row.id] = el;
                }}
                className={`grid grid-cols-1 md:grid-cols-2 text-sm leading-relaxed transition-colors ${
                  isActiveChange ? 'ring-2 ring-inset ring-violet-500/60' : ''
                }`}
              >
                {/* Left / Original */}
                <div
                  className={`p-3.5 md:border-r border-slate-200/70 dark:border-white/[0.06] ${leftBg}`}
                >
                  {row.type === 'modified' && row.wordDiff ? (
                    <p className="text-slate-800 dark:text-slate-200">
                      {row.wordDiff.map((part, i) => {
                        if (part.added) return null;
                        if (part.removed) {
                          return (
                            <span
                              key={i}
                              className="bg-rose-500/30 text-rose-900 dark:text-rose-200 line-through decoration-rose-400 px-0.5 rounded"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        return <span key={i}>{part.value}</span>;
                      })}
                    </p>
                  ) : row.originalText ? (
                    <p
                      className={
                        row.type === 'removed'
                          ? 'text-rose-900 dark:text-rose-200'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {row.originalText}
                    </p>
                  ) : (
                    <span className="text-xs italic text-slate-400 dark:text-slate-600">
                      —
                    </span>
                  )}
                </div>

                {/* Right / Updated */}
                <div className={`p-3.5 ${rightBg}`}>
                  {row.type === 'modified' && row.wordDiff ? (
                    <p className="text-slate-800 dark:text-slate-200">
                      {row.wordDiff.map((part, i) => {
                        if (part.removed) return null;
                        if (part.added) {
                          return (
                            <span
                              key={i}
                              className="bg-emerald-500/30 text-emerald-900 dark:text-emerald-200 font-medium px-0.5 rounded"
                            >
                              {part.value}
                            </span>
                          );
                        }
                        return <span key={i}>{part.value}</span>;
                      })}
                    </p>
                  ) : row.updatedText ? (
                    <p
                      className={
                        row.type === 'added'
                          ? 'text-emerald-900 dark:text-emerald-200'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {row.updatedText}
                    </p>
                  ) : (
                    <span className="text-xs italic text-slate-400 dark:text-slate-600">
                      —
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
