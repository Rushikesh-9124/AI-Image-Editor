'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import { Download, Share2, RefreshCw, SplitSquareHorizontal, Maximize2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEditorStore } from '@/lib/store';
import { getDownloadUrl } from '@/lib/api';

export function ResultViewer() {
  const { resultUrl, uploadedImageUrl, currentJob, showComparison, setShowComparison, reset } = useEditorStore();
  const [fullscreen, setFullscreen] = useState(false);

  if (!resultUrl) return null;

  const handleDownload = async () => {
    if (!currentJob) return;
    const url = getDownloadUrl(currentJob.jobId);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prisma-${currentJob.jobId}.png`;
    link.click();
    toast.success('Downloading image...');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(resultUrl);
      toast.success('Image URL copied to clipboard!');
    } catch {
      toast.error('Could not copy URL');
    }
  };

  return (
    <>
      <motion.div
        className="flex flex-col gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Result header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            <span className="text-neon-green text-sm font-mono">Transformation Complete</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowComparison(!showComparison)}
              className={`p-2 rounded-lg border text-sm flex items-center gap-1.5 transition-all ${
                showComparison 
                  ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan' 
                  : 'glass border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <SplitSquareHorizontal className="w-4 h-4" />
              <span className="text-xs">Compare</span>
            </button>
            <button
              onClick={() => setFullscreen(true)}
              className="p-2 rounded-lg glass border border-white/10 text-white/50 hover:text-white transition-all"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Image display */}
        <div className="rounded-2xl overflow-hidden bg-ink-900 aspect-square relative">
          <AnimatePresence mode="wait">
            {showComparison && uploadedImageUrl ? (
              <motion.div
                key="compare"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full"
              >
                <ReactCompareSlider
                  itemOne={<ReactCompareSliderImage src={uploadedImageUrl} alt="Original" style={{ objectFit: 'cover', width: '100%', height: '100%' }} />}
                  itemTwo={<ReactCompareSliderImage src={resultUrl} alt="Transformed" style={{ objectFit: 'cover', width: '100%', height: '100%' }} />}
                  style={{ width: '100%', height: '100%' }}
                />
              </motion.div>
            ) : (
              <motion.img
                key="result"
                src={resultUrl}
                alt="Transformed"
                className="w-full h-full object-cover"
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Metadata */}
        {currentJob?.metadata && (
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Resolution', value: `${currentJob.metadata.width}×${currentJob.metadata.height}` },
              { label: 'Model', value: currentJob.metadata.model },
              { label: 'Time', value: currentJob.metadata.processingTime ? `${(currentJob.metadata.processingTime / 1000).toFixed(1)}s` : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="glass rounded-lg p-2 text-center">
                <p className="text-white/30 text-xs">{label}</p>
                <p className="text-white/70 text-xs font-mono mt-0.5 truncate">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={handleDownload}
            className="btn-primary py-3 rounded-xl text-sm flex items-center justify-center gap-2 col-span-2"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          <button
            onClick={handleShare}
            className="py-3 rounded-xl glass border border-white/10 text-white/60 hover:text-white transition-all flex items-center justify-center"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={reset}
          className="py-3 rounded-xl glass border border-white/10 text-white/40 hover:text-white text-sm flex items-center justify-center gap-2 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Transform Another Image
        </button>
      </motion.div>

      {/* Fullscreen modal */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            className="fixed inset-0 z-50 bg-ink-950/95 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(false)}
          >
            <motion.img
              src={resultUrl}
              alt="Fullscreen"
              className="max-w-full max-h-full object-contain rounded-2xl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
