import axios from 'axios';
import { UploadResponse, TransformJob, GalleryItem, StyleConfig } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 120000,
});

// Upload image
export async function uploadImage(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post<UploadResponse>('/api/images/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// Transform image with style
export async function transformImage(
  imageId: string,
  styleId: string,
  config: StyleConfig
): Promise<{ jobId: string }> {
  const { data } = await api.post('/api/transform', { imageId, styleId, config });
  return data;
}

// Poll job status
export async function getJobStatus(jobId: string): Promise<TransformJob> {
  const { data } = await api.get<TransformJob>(`/api/jobs/${jobId}`);
  return data;
}

// Get gallery
export async function getGallery(page = 1, limit = 12): Promise<{ items: GalleryItem[]; total: number }> {
  const { data } = await api.get('/api/gallery', { params: { page, limit } });
  return data;
}

// Delete gallery item
export async function deleteGalleryItem(id: string): Promise<void> {
  await api.delete(`/api/gallery/${id}`);
}

// Download image
export function getDownloadUrl(jobId: string): string {
  return `${API_URL}/api/jobs/${jobId}/download`;
}

// Poll until job completes
export async function pollJobCompletion(
  jobId: string,
  onProgress: (job: TransformJob) => void,
  interval = 1500
): Promise<TransformJob> {
  return new Promise((resolve, reject) => {
    const poll = async () => {
      try {
        const job = await getJobStatus(jobId);
        onProgress(job);
        if (job.status === 'completed') {
          resolve(job);
        } else if (job.status === 'failed') {
          reject(new Error(job.error || 'Job failed'));
        } else {
          setTimeout(poll, interval);
        }
      } catch (err) {
        reject(err);
      }
    };
    poll();
  });
}
