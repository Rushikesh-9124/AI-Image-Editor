'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap, Shield, Layers } from 'lucide-react';
import { ART_STYLES } from '@/lib/styles';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-ink-950 grid-bg overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-display text-xl font-bold text-neon-cyan text-glow-cyan">PRISMA</span>
          <div className="flex items-center gap-6">
            <Link href="/gallery" className="text-sm text-white/60 hover:text-white transition-colors">Gallery</Link>
            <Link href="/editor" className="btn-primary px-5 py-2 rounded-full text-sm">
              Launch Editor
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6">
        {/* Background orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-neon-cyan opacity-5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-neon-purple opacity-5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-neon-cyan/20 text-neon-cyan text-sm mb-8">
              <Sparkles className="w-4 h-4" />
              <span>Powered by Stable Diffusion XL + ControlNet</span>
            </div>
          </motion.div>

          <motion.h1
            className="font-display text-6xl md:text-8xl font-bold leading-none mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <span className="text-white">Transform Any</span>
            <br />
            <span className="bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink bg-clip-text text-transparent">
              Image Into Art
            </span>
          </motion.h1>

          <motion.p
            className="text-white/50 text-xl max-w-2xl mx-auto mb-10 font-body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            12 world-class AI art styles. Ghibli dreams, Pixar magic, Cyberpunk neons — 
            powered by state-of-the-art diffusion models and ControlNet.
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <Link href="/editor" className="btn-primary px-8 py-4 rounded-full text-lg flex items-center gap-2 group">
              Start Creating
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/gallery" className="px-8 py-4 rounded-full glass border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all">
              View Gallery
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Style grid */}
      <section className="px-6 pb-24">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            className="font-display text-3xl text-center text-white/80 mb-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            12 Signature Styles
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ART_STYLES.map((style, i) => (
              <motion.div
                key={style.id}
                className="glass rounded-2xl p-5 border border-white/5 hover:border-neon-cyan/30 transition-all cursor-pointer group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center text-2xl mb-3`}>
                  {style.emoji}
                </div>
                <h3 className="font-body font-semibold text-white text-sm mb-1">{style.name}</h3>
                <p className="text-white/40 text-xs leading-relaxed line-clamp-2">{style.description}</p>
                <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-white/5 text-white/30 text-xs">{style.category}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            { icon: Zap, title: 'Lightning Fast', desc: 'Optimized inference pipeline with GPU acceleration. Results in under 30 seconds.', color: 'text-neon-gold' },
            { icon: Layers, title: 'High Resolution', desc: 'SDXL 1024×1024 native resolution with tile upscaling for print-quality output.', color: 'text-neon-cyan' },
            { icon: Shield, title: 'Private & Secure', desc: 'Your images are processed securely and auto-deleted after 24 hours.', color: 'text-neon-purple' },
          ].map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              className="glass rounded-2xl p-6 border border-white/5"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Icon className={`w-8 h-8 ${color} mb-4`} />
              <h3 className="font-body font-semibold text-white mb-2">{title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="font-display text-neon-cyan font-bold">PRISMA</span>
          <p className="text-white/20 text-sm">AI Image Style Transfer · Built with SDXL + ControlNet</p>
        </div>
      </footer>
    </main>
  );
}
