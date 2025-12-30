import { useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResult {
  id: string;
  audioUrl: string;
  publicId: string;
  duration: number;
  waveform?: number[];
  bpm?: number | null;
  key?: string | null;
  fileSize: number;
  mimeType: string;
}

/**
 * Hook for uploading audio files
 */
export const useAudioUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Get authentication token
   */
  const getAuthToken = (): string | null => {
    return localStorage.getItem('auth_token');
  };

  /**
   * Upload a single audio file
   */
  const uploadAudio = useCallback(
    async (
      file: File,
      metadata?: {
        title?: string;
        description?: string;
        category?: string;
        tags?: string[];
      }
    ): Promise<UploadResult | null> => {
      if (!file) {
        setError('No file provided');
        return null;
      }

      // Validate file type
      const allowedTypes = [
        'audio/mpeg',
        'audio/mp3',
        'audio/wav',
        'audio/wave',
        'audio/x-wav',
        'audio/aac',
        'audio/ogg',
        'audio/webm',
        'audio/flac',
        'audio/mp4',
        'audio/x-m4a',
      ];

      if (!allowedTypes.includes(file.type)) {
        const errorMsg = 'Invalid file type. Only audio files are allowed.';
        setError(errorMsg);
        toast.error(errorMsg);
        return null;
      }

      // Validate file size (50MB max)
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        const errorMsg = 'File size exceeds 50MB limit';
        setError(errorMsg);
        toast.error(errorMsg);
        return null;
      }

      setIsUploading(true);
      setError(null);
      setUploadProgress({ loaded: 0, total: file.size, percentage: 0 });

      try {
        const formData = new FormData();
        formData.append('audio', file);
        
        if (metadata?.title) {
          formData.append('title', metadata.title);
        }
        if (metadata?.description) {
          formData.append('description', metadata.description);
        }
        if (metadata?.category) {
          formData.append('category', metadata.category);
        }
        if (metadata?.tags) {
          formData.append('tags', JSON.stringify(metadata.tags));
        }

        const token = getAuthToken();
        const response = await axios.post<{
          success: boolean;
          data: {
            element: {
              _id: string;
              audioUrl: string;
              metadata: {
                cloudinaryPublicId: string;
              };
              duration: number;
              waveform?: number[];
              bpm?: number | null;
              key?: string | null;
              fileSize: number;
              mimeType: string;
            };
          };
        }>(`${API_URL}/elements/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: token ? `Bearer ${token}` : '',
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentage = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress({
                loaded: progressEvent.loaded,
                total: progressEvent.total,
                percentage,
              });
            }
          },
        });

        if (response.data.success) {
          const element = response.data.data.element;
          toast.success('Audio uploaded successfully');
          
          return {
            id: element._id,
            audioUrl: element.audioUrl,
            publicId: element.metadata.cloudinaryPublicId,
            duration: element.duration,
            waveform: element.waveform,
            bpm: element.bpm,
            key: element.key,
            fileSize: element.fileSize,
            mimeType: element.mimeType,
          };
        }

        throw new Error('Upload failed');
      } catch (err: any) {
        const errorMsg =
          err.response?.data?.error?.message ||
          err.message ||
          'Failed to upload audio';
        setError(errorMsg);
        toast.error(errorMsg);
        return null;
      } finally {
        setIsUploading(false);
        setUploadProgress(null);
      }
    },
    []
  );

  /**
   * Upload multiple audio files
   */
  const uploadMultipleAudio = useCallback(
    async (
      files: File[],
      metadata?: {
        title?: string;
        description?: string;
        category?: string;
        tags?: string[];
      }
    ): Promise<UploadResult[]> => {
      const results: UploadResult[] = [];

      for (const file of files) {
        const result = await uploadAudio(file, metadata);
        if (result) {
          results.push(result);
        }
      }

      return results;
    },
    [uploadAudio]
  );

  return {
    uploadAudio,
    uploadMultipleAudio,
    isUploading,
    uploadProgress,
    error,
  };
};

export default useAudioUpload;

