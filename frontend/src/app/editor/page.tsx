'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Wand2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { ImageUploader } from '@/components/editor/ImageUploader';
import { StyleSelector } from '@/components/editor/StyleSelector';
import { StyleConfigPanel } from '@/components/editor/StyleConfigPanel';
import { ProcessingPanel } from '@/components/editor/ProcessingPanel';
import { ResultViewer } from '@/components/editor/ResultViewer';
import { useEditorStore } from '@/lib/store';
import { transformImage, pollJobCompletion } from '@/lib/api';

export default function EditorPage() {
  const {
    imageId, selectedStyle, styleConfig,
    isProcessing, resultUrl, currentJob,
    setIsProcessing, setCurrentJob, setResultUrl,
  } = useEditorStore();

  const [error, setError] = useState<string | null>(null);

  const handleTransform = async () => {
    if (!imageId) { toast.error('Please upload an image first'); return; }
    if (!selectedStyle) { toast.error('Please select a style'); return; }

    setError(null);
    setIsProcessing(true);
    setResultUrl(null);

    try {
      const { jobId } = await transformImage(imageId, selectedStyle.id, styleConfig);

      const job = await pollJobCompletion(jobId, (updated) => {
        setCurrentJob(updated);
      });

      setResultUrl(job.resultUrl!);
      toast.success('✨ Transformation complete!');
    } catch (err: any) {
      const msg = err?.message || 'Transformation failed. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const canTransform = !!imageId && !!selectedStyle && !isProcessing;

  return (
    <main className="min-h-screen bg-ink-950 grid-bg">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-lg glass border border-white/10 text-white/50 hover:text-white transition-all">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="font-display text-xl font-bold text-neon-cyan">PRISMA</span>
            <span className="hidden md:block text-white/20 text-sm">/ Editor</span>
          </div>
          <Link href="/gallery" className="text-sm text-white/40 hover:text-white transition-colors">
            Gallery
          </Link>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4 md:px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1fr_380px] gap-6">

          {/* Left: Upload + Result */}
          <div className="flex flex-col gap-6">
            {/* Upload area */}
            <motion.div
              className="glass-strong rounded-2xl p-5 border border-white/5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-white/50 text-sm uppercase tracking-widest mb-4 font-body">
                Source Image
              </h2>
              <ImageUploader />
            </motion.div>

            {/* Processing */}
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <ProcessingPanel />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result */}
            <AnimatePresence>
              {resultUrl && (
                <motion.div
                  className="glass-strong rounded-2xl p-5 border border-neon-cyan/10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-neon-cyan/60 text-sm uppercase tracking-widest mb-4 font-body">
                    Result
                  </h2>
                  <ResultViewer />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  className="flex items-center gap-3 p-4 rounded-xl border border-neon-pink/20 bg-neon-pink/5 text-neon-pink"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Style panel */}
          <div className="flex flex-col gap-4">
            <motion.div
              className="glass-strong rounded-2xl p-5 border border-white/5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h2 className="text-white/50 text-sm uppercase tracking-widest mb-4 font-body">
                Choose Style
              </h2>
              <StyleSelector />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <StyleConfigPanel />
            </motion.div>

            {/* Transform button */}
            <motion.button
              onClick={handleTransform}
              disabled={!canTransform}
              className={`
                w-full py-4 rounded-2xl font-body font-bold text-lg flex items-center justify-center gap-3
                transition-all duration-300
                ${canTransform
                  ? 'btn-primary shadow-lg shadow-neon-cyan/20'
                  : 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
                }
              `}
              whileHover={canTransform ? { scale: 1.02, y: -2 } : {}}
              whileTap={canTransform ? { scale: 0.98 } : {}}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Transform Image
                </>
              )}
            </motion.button>

            {!imageId && (
              <p className="text-center text-white/20 text-xs font-body">
                Upload an image to get started
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
