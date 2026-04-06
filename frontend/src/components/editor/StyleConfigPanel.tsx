'use client';

import { motion } from 'framer-motion';
import { Sliders, Info } from 'lucide-react';
import { useEditorStore } from '@/lib/store';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  tooltip?: string;
  format?: (v: number) => string;
}

function SliderField({ label, value, min, max, step, onChange, tooltip, format }: SliderFieldProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-white/60 text-sm font-body">{label}</span>
          {tooltip && (
            <div className="group relative">
              <Info className="w-3.5 h-3.5 text-white/20 cursor-help" />
              <div className="absolute bottom-full left-0 mb-1 px-2 py-1 rounded glass-strong text-white/70 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                {tooltip}
              </div>
            </div>
          )}
        </div>
        <span className="text-neon-cyan font-mono text-sm">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>
      <div className="relative h-1.5 bg-ink-800 rounded-full">
        <div
          className="absolute h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple transition-all"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-neon-cyan border-2 border-ink-950 shadow-lg transition-all"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  );
}

export function StyleConfigPanel() {
  const { styleConfig, setStyleConfig } = useEditorStore();

  return (
    <motion.div
      className="glass rounded-xl p-4 border border-white/5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Sliders className="w-4 h-4 text-neon-purple" />
        <span className="text-white/60 text-sm font-body uppercase tracking-wide">Advanced Controls</span>
      </div>

      <div className="flex flex-col gap-5">
        <SliderField
          label="Style Strength"
          value={styleConfig.strength}
          min={0.3}
          max={1.0}
          step={0.05}
          onChange={v => setStyleConfig({ strength: v })}
          tooltip="How strongly to apply the art style (0.3 = subtle, 1.0 = full transformation)"
          format={v => `${Math.round(v * 100)}%`}
        />
        <SliderField
          label="Guidance Scale"
          value={styleConfig.guidance}
          min={1}
          max={20}
          step={0.5}
          onChange={v => setStyleConfig({ guidance: v })}
          tooltip="How closely the model follows the style prompt (higher = more stylized)"
          format={v => v.toFixed(1)}
        />
        <SliderField
          label="Inference Steps"
          value={styleConfig.steps}
          min={10}
          max={50}
          step={5}
          onChange={v => setStyleConfig({ steps: v })}
          tooltip="More steps = higher quality but slower processing"
          format={v => `${v}`}
        />
      </div>
    </motion.div>
  );
}
