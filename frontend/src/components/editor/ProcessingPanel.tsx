'use client';

import { motion } from 'framer-motion';
import { Cpu, Clock, Zap } from 'lucide-react';
import { useEditorStore } from '@/lib/store';

const STAGE_LABELS = [
  'Encoding image features...',
  'Applying style transfer...',
  'Running diffusion steps...',
  'Upscaling and refining...',
  'Finalizing output...',
];

export function ProcessingPanel() {
  const { currentJob, selectedStyle } = useEditorStore();

  if (!currentJob || currentJob.status === 'completed' || currentJob.status === 'failed') return null;

  const progress = currentJob.progress || 0;
  const stageIndex = Math.min(Math.floor(progress / 20), STAGE_LABELS.length - 1);
  const stageLabel = STAGE_LABELS[stageIndex];

  return (
    <motion.div
      className="glass-strong rounded-2xl p-6 border border-neon-cyan/10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-neon-cyan/10 flex items-center justify-center">
          <Cpu className="w-5 h-5 text-neon-cyan animate-pulse" />
        </div>
        <div>
          <p className="font-body font-semibold text-white text-sm">
            Applying {selectedStyle?.name} Style
          </p>
          <p className="text-white/40 text-xs">{stageLabel}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="flex justify-between mb-2">
          <span className="text-white/40 text-xs font-mono">Progress</span>
          <span className="text-neon-cyan text-xs font-mono">{progress}%</span>
        </div>
        <div className="h-2 bg-ink-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Shimmer overlay */}
      <div className="h-2 bg-ink-800 rounded-full overflow-hidden -mt-2 opacity-30">
        <div className="h-full shimmer" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="glass rounded-lg p-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-neon-gold" />
          <div>
            <p className="text-white/30 text-xs">GPU</p>
            <p className="text-white/70 text-xs font-mono">Active</p>
          </div>
        </div>
        <div className="glass rounded-lg p-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-neon-purple" />
          <div>
            <p className="text-white/30 text-xs">Est. Time</p>
            <p className="text-white/70 text-xs font-mono">~{Math.max(5, Math.ceil((100 - progress) / 5))}s</p>
          </div>
        </div>
      </div>

      {/* Animated dots */}
      <div className="flex justify-center gap-1.5 mt-4">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-neon-cyan"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    </motion.div>
  );
}
