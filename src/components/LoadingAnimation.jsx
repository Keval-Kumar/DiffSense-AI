import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function LoadingAnimation({ message = 'Processing...', progress = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="glass-card rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center"
    >
      <div className="relative flex items-center justify-center">
        <div className="w-11 h-11 rounded-full bg-violet-500/20 animate-ping absolute" />
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-glow-violet">
          <Loader2 className="w-5 h-5 text-white animate-spin" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{message}</p>
      {typeof progress === 'number' && (
        <div className="w-full max-w-xs h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </motion.div>
  );
}
