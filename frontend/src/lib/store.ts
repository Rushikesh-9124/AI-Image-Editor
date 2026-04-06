import { create } from 'zustand';
import { ArtStyle, TransformJob, StyleConfig } from '@/types';
import { ART_STYLES } from './styles';

interface EditorState {
  // Upload
  uploadedFile: File | null;
  uploadedImageUrl: string | null;
  imageId: string | null;
  imageDimensions: { width: number; height: number } | null;

  // Style selection
  selectedStyle: ArtStyle | null;
  styleConfig: StyleConfig;

  // Job
  currentJob: TransformJob | null;
  isProcessing: boolean;

  // Result
  resultUrl: string | null;
  showComparison: boolean;

  // Actions
  setUploadedFile: (file: File, url: string, id: string, dims: { width: number; height: number }) => void;
  setSelectedStyle: (style: ArtStyle) => void;
  setStyleConfig: (config: Partial<StyleConfig>) => void;
  setCurrentJob: (job: TransformJob | null) => void;
  setIsProcessing: (v: boolean) => void;
  setResultUrl: (url: string | null) => void;
  setShowComparison: (v: boolean) => void;
  reset: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  uploadedFile: null,
  uploadedImageUrl: null,
  imageId: null,
  imageDimensions: null,
  selectedStyle: ART_STYLES[0],
  styleConfig: { strength: 0.75, guidance: 7.5, steps: 30 },
  currentJob: null,
  isProcessing: false,
  resultUrl: null,
  showComparison: false,

  setUploadedFile: (file, url, id, dims) =>
    set({ uploadedFile: file, uploadedImageUrl: url, imageId: id, imageDimensions: dims, resultUrl: null, currentJob: null }),

  setSelectedStyle: (style) =>
    set({ selectedStyle: style, styleConfig: { strength: style.strength, guidance: 7.5, steps: 30 } }),

  setStyleConfig: (config) =>
    set((state) => ({ styleConfig: { ...state.styleConfig, ...config } })),

  setCurrentJob: (job) => set({ currentJob: job }),
  setIsProcessing: (v) => set({ isProcessing: v }),
  setResultUrl: (url) => set({ resultUrl: url }),
  setShowComparison: (v) => set({ showComparison: v }),

  reset: () =>
    set({
      uploadedFile: null,
      uploadedImageUrl: null,
      imageId: null,
      imageDimensions: null,
      currentJob: null,
      isProcessing: false,
      resultUrl: null,
      showComparison: false,
    }),
}));
