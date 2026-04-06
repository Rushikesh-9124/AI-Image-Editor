export interface ArtStyle {
  id: string;
  name: string;
  description: string;
  category: string;
  emoji: string;
  gradient: string;
  model: string;
  strength: number;
  preview?: string;
}

export interface TransformJob {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  style: string;
  originalUrl?: string;
  resultUrl?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
  metadata?: {
    width: number;
    height: number;
    processingTime?: number;
    model: string;
  };
}

export interface UploadResponse {
  success: boolean;
  imageId: string;
  url: string;
  filename: string;
  size: number;
  width: number;
  height: number;
}

export interface GalleryItem {
  _id: string;
  imageId: string;
  originalUrl: string;
  resultUrl: string;
  style: string;
  createdAt: string;
  metadata: {
    width: number;
    height: number;
    processingTime: number;
    model: string;
  };
}

export interface StyleConfig {
  strength: number;
  guidance: number;
  steps: number;
  seed?: number;
}
