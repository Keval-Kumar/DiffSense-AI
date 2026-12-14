import React from 'react';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  MinusCircle,
  Edit3,
  CheckCircle2,
  Percent,
  FileText,
  Sparkles,
} from 'lucide-react';

export default function ComparisonStats({ stats, mode = 'document', entityChanges = null, semanticInfo = null }) {
  const cards =
    mode === 'document'
      ? [
          {
            label: 'Similarity',
            value: `${stats.similarity}%`,
            icon: Percent,
            color: 'text-cyan-400',
            bg: 'bg-cyan-500/10 border-cyan-500/25',
          },
          {
            label: 'Original Words',
            value: stats.originalWords,
            icon: FileText,
            color: 'text-slate-300',
            bg: 'bg-slate-500/10 border-slate-500/20',
          },
          {
            label: 'Updated Words',
            value: stats.updatedWords,
            icon: FileText,
            color: 'text-slate-300',
            bg: 'bg-slate-500/10 border-slate-500/20',
          },
          {
            label: 'Additions',
            value: stats.additions,
            icon: PlusCircle,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/25',
          },
          {
            label: 'Removals',
            value: stats.removals,
            icon: MinusCircle,
            color: 'text-rose-400',
            bg: 'bg-rose-500/10 border-rose-500/25',
          },
          {
            label: 'Modified',
            value: stats.modifications,
            icon: Edit3,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10 border-amber-500/25',
          },
        ]
      : [
          {
            label: 'Similarity',
            value: `${stats.similarity}%`,
            icon: Percent,
            color: 'text-cyan-400',
            bg: 'bg-cyan-500/10 border-cyan-500/25',
          },
          {
            label: 'Original Lines',
            value: stats.originalLines,
            icon: FileText,
            color: 'text-slate-300',
            bg: 'bg-slate-500/10 border-slate-500/20',
          },
          {
            label: 'Updated Lines',
            value: stats.updatedLines,
            icon: FileText,
            color: 'text-slate-300',
            bg: 'bg-slate-500/10 border-slate-500/20',
          },
          {
            label: 'Added Lines',
            value: stats.addedLines,
            icon: PlusCircle,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/25',
          },
          {
            label: 'Removed Lines',
            value: stats.removedLines,
            icon: MinusCircle,
            color: 'text-rose-400',
            bg: 'bg-rose-500/10 border-rose-500/25',
          },
          {
            label: 'Modified Lines',
            value: stats.modifiedLines,
            icon: Edit3,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10 border-amber-500/25',
          },
        ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`rounded-2xl border p-4 glass-card ${item.bg}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {item.value}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* NLP Entity & Semantic Status */}
      {(entityChanges || semanticInfo) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {entityChanges && (
            <div className="glass-card rounded-2xl p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-violet-400" />
                NLP Named Entity &amp; Value Changes
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-600 dark:text-slate-400">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Dates: </span>
                  {entityChanges.dates.removed.length || entityChanges.dates.added.length ? (
                    <span>
                      <span className="text-rose-400">
                        {entityChanges.dates.removed.join(', ') || '—'}
                      </span>{' '}
                      →{' '}
                      <span className="text-emerald-400">
                        {entityChanges.dates.added.join(', ') || '—'}
                      </span>
                    </span>
                  ) : (
                    'No date changes'
                  )}
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Numbers: </span>
                  {entityChanges.numbers.removed.length || entityChanges.numbers.added.length ? (
                    <span>
                      <span className="text-rose-400">
                        {entityChanges.numbers.removed.slice(0, 3).join(', ') || '—'}
                      </span>{' '}
                      →{' '}
                      <span className="text-emerald-400">
                        {entityChanges.numbers.added.slice(0, 3).join(', ') || '—'}
                      </span>
                    </span>
                  ) : (
                    'No numeric changes'
                  )}
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Entities: </span>
                  {entityChanges.entities.removed.length || entityChanges.entities.added.length ? (
                    <span>
                      <span className="text-rose-400">
                        {entityChanges.entities.removed.slice(0, 2).join(', ') || '—'}
                      </span>{' '}
                      →{' '}
                      <span className="text-emerald-400">
                        {entityChanges.entities.added.slice(0, 2).join(', ') || '—'}
                      </span>
                    </span>
                  ) : (
                    'No entity changes'
                  )}
                </div>
              </div>
            </div>
          )}

          {semanticInfo && (
            <div className="glass-card rounded-2xl p-4 text-xs flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Semantic Comparison Status
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {semanticInfo.available
                    ? `Semantic similarity (${semanticInfo.model}): ${semanticInfo.score}%`
                    : semanticInfo.reason}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
