'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ImageIcon, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadImage } from '@/lib/api';
import { useEditorStore } from '@/lib/store';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED = { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] };

export function ImageUploader() {
  const [uploading, setUploading] = useState(false);
  const { uploadedImageUrl, setUploadedFile, reset } = useEditorStore();

  const onDrop = useCallback(async (accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadImage(file);
      const localUrl = URL.createObjectURL(file);
      setUploadedFile(file, result.url, result.imageId, { width: result.width, height: result.height });
      toast.success('Image uploaded successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [setUploadedFile]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled: uploading,
  });

  const rejection = fileRejections[0]?.errors[0];

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {uploadedImageUrl ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative rounded-2xl overflow-hidden aspect-square bg-ink-900"
          >
            <img
              src={uploadedImageUrl}
              alt="Uploaded"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
            <button
              onClick={reset}
              className="absolute top-3 right-3 p-2 rounded-full glass border border-white/10 text-white/70 hover:text-white hover:border-neon-pink/50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-neon-cyan" />
              <span className="text-white/70 text-sm font-mono">Image loaded</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            {...getRootProps()}
            className={`
              drop-zone rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer
              ${isDragActive ? 'active' : ''}
              ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <input {...getInputProps()} />
            <motion.div
              animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
              className="flex flex-col items-center gap-4 p-8 text-center"
            >
              {uploading ? (
                <>
                  <div className="w-16 h-16 rounded-full border-2 border-neon-cyan/30 border-t-neon-cyan animate-spin" />
                  <p className="text-neon-cyan font-body">Uploading...</p>
                </>
              ) : (
                <>
                  <div className={`
                    w-16 h-16 rounded-2xl flex items-center justify-center
                    ${isDragActive ? 'bg-neon-cyan/20 text-neon-cyan' : 'glass text-white/30'}
                    transition-all duration-300
                  `}>
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-white/70 font-body mb-1">
                      {isDragActive ? 'Drop it!' : 'Drop your image here'}
                    </p>
                    <p className="text-white/30 text-sm">or click to browse</p>
                  </div>
                  <div className="text-white/20 text-xs font-mono">
                    JPG · PNG · WebP · Max 10MB
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {rejection && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center gap-2 text-neon-pink text-sm"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{rejection.code === 'file-too-large' ? 'File too large (max 10MB)' : rejection.message}</span>
        </motion.div>
      )}
    </div>
  );
}
