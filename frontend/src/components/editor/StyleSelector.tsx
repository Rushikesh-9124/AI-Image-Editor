'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { ART_STYLES, STYLE_CATEGORIES } from '@/lib/styles';
import { useEditorStore } from '@/lib/store';

export function StyleSelector() {
  const { selectedStyle, setSelectedStyle } = useEditorStore();
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', ...STYLE_CATEGORIES];
  const filtered = activeCategory === 'All' 
    ? ART_STYLES 
    : ART_STYLES.filter(s => s.category === activeCategory);

  return (
    <div className="flex flex-col gap-4">
      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`
              flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all
              ${activeCategory === cat
                ? 'bg-neon-cyan text-ink-950'
                : 'glass border border-white/10 text-white/50 hover:text-white hover:border-white/20'
              }
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Style grid */}
      <div className="grid grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
        {filtered.map((style, i) => (
          <motion.button
            key={style.id}
            onClick={() => setSelectedStyle(style)}
            className={`
              style-card relative text-left rounded-xl p-3 border transition-all
              ${selectedStyle?.id === style.id
                ? 'selected glass-strong'
                : 'glass border-white/5 hover:border-white/15'
              }
            `}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            layout
          >
            {/* Gradient icon */}
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${style.gradient} flex items-center justify-center text-xl mb-2`}>
              {style.emoji}
            </div>

            {/* Selected check */}
            {selectedStyle?.id === style.id && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2 w-5 h-5 rounded-full bg-neon-cyan flex items-center justify-center"
              >
                <Check className="w-3 h-3 text-ink-950" strokeWidth={3} />
              </motion.div>
            )}

            <p className="font-body font-semibold text-white text-xs leading-tight mb-0.5">
              {style.name}
            </p>
            <p className="text-white/30 text-xs line-clamp-2 leading-relaxed">
              {style.description}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
