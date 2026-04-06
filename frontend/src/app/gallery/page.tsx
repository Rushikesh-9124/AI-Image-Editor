'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Download, Trash2, ImageOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getGallery, deleteGalleryItem, getDownloadUrl } from '@/lib/api';
import { GalleryItem } from '@/types';
import { ART_STYLES } from '@/lib/styles';

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const fetchGallery = async (p = 1) => {
    setLoading(true);
    try {
      const { items: data, total: t } = await getGallery(p, 12);
      setItems(prev => p === 1 ? data : [...prev, ...data]);
      setTotal(t);
      setPage(p);
    } catch {
      toast.error('Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGallery(); }, []);

  const handleDelete = async (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteGalleryItem(item._id);
      setItems(prev => prev.filter(i => i._id !== item._id));
      if (selected?._id === item._id) setSelected(null);
      toast.success('Deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const getStyleInfo = (styleId: string) =>
    ART_STYLES.find(s => s.id === styleId);

  return (
    <main className="min-h-screen bg-ink-950 grid-bg">
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-lg glass border border-white/10 text-white/50 hover:text-white transition-all">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="font-display text-xl font-bold text-neon-cyan">PRISMA</span>
            <span className="hidden md:block text-white/20 text-sm">/ Gallery</span>
          </div>
          <Link href="/editor" className="btn-primary px-5 py-2 rounded-full text-sm">
            New Transform
          </Link>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4 md:px-6 max-w-7xl mx-auto">
        <motion.div className="mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl text-white mb-2">Your Gallery</h1>
          <p className="text-white/40">{total} transformations created</p>
        </motion.div>

        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <motion.div
            className="flex flex-col items-center justify-center h-64 gap-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <ImageOff className="w-12 h-12 text-white/20" />
            <p className="text-white/40">No transformations yet.</p>
            <Link href="/editor" className="btn-primary px-6 py-3 rounded-full text-sm">
              Create Your First
            </Link>
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item, i) => {
                const styleInfo = getStyleInfo(item.style);
                return (
                  <motion.div
                    key={item._id}
                    className="group relative rounded-2xl overflow-hidden bg-ink-900 aspect-square cursor-pointer border border-white/5 hover:border-neon-cyan/30 transition-all"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    whileHover={{ y: -4 }}
                    onClick={() => setSelected(item)}
                  >
                    <img src={item.resultUrl} alt={item.style} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Style badge */}
                    <div className="absolute top-2 left-2 px-2 py-1 rounded-full glass-strong text-xs text-white/70 opacity-0 group-hover:opacity-100 transition-opacity">
                      {styleInfo?.emoji} {styleInfo?.name || item.style}
                    </div>

                    {/* Actions */}
                    <div className="absolute bottom-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); const link = document.createElement('a'); link.href = getDownloadUrl(item._id); link.download = 'prisma.png'; link.click(); }}
                        className="p-1.5 rounded-lg glass border border-white/10 text-white/70 hover:text-white"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(item, e)}
                        className="p-1.5 rounded-lg glass border border-neon-pink/20 text-neon-pink/70 hover:text-neon-pink"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {items.length < total && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => fetchGallery(page + 1)}
                  disabled={loading}
                  className="px-8 py-3 rounded-full glass border border-white/10 text-white/60 hover:text-white hover:border-neon-cyan/30 transition-all"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 bg-ink-950/90 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="glass-strong rounded-2xl overflow-hidden max-w-2xl w-full border border-neon-cyan/10"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <img src={selected.resultUrl} alt={selected.style} className="w-full aspect-square object-cover" />
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-white font-body font-semibold">
                    {getStyleInfo(selected.style)?.emoji} {getStyleInfo(selected.style)?.name || selected.style}
                  </p>
                  <p className="text-white/40 text-xs font-mono mt-0.5">
                    {new Date(selected.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => { const link = document.createElement('a'); link.href = selected.resultUrl; link.download = 'prisma.png'; link.click(); }}
                  className="btn-primary px-5 py-2 rounded-full text-sm flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
