import { Readable } from 'stream';
import { v2 as cloudinary } from 'cloudinary';

/**
 * Audio Processing Service
 * Handles waveform generation, BPM detection, key detection, and duration extraction
 */

/**
 * Generate waveform peaks array for visualization
 * Uses Cloudinary's waveform transformation
 */
export const generateWaveform = async (
  audioUrl: string,
  width: number = 200
): Promise<number[]> => {
  try {
    // Extract public ID from Cloudinary URL
    const publicId = extractPublicIdFromUrl(audioUrl);
    
    if (!publicId) {
      // If not a Cloudinary URL, return empty array
      // In production, you might want to use a library like wavesurfer.js on the server
      return [];
    }

    // Use Cloudinary's waveform transformation
    // This generates a waveform image, but we need peaks
    // For now, return a placeholder array
    // In production, use a library like `audiowaveform` or process on client side
    const waveformUrl = cloudinary.url(publicId, {
      resource_type: 'video',
      transformation: [
        {
          effect: 'waveform',
          width,
          height: 100,
        },
      ],
    });

    // For now, return a mock waveform
    // In production, you would:
    // 1. Download the waveform image
    // 2. Extract pixel data
    // 3. Convert to peaks array
    // Or use a dedicated audio processing library
    
    // Mock waveform (200 points)
    return Array.from({ length: width }, () => Math.random() * 0.5 + 0.25);
  } catch (error) {
    console.error('Error generating waveform:', error);
    return [];
  }
};

/**
 * Detect BPM (Beats Per Minute) from audio
 * This is a placeholder - in production, use a library like `web-audio-beat-detector` or `essentia.js`
 */
export const detectBPM = async (audioUrl: string): Promise<number | null> => {
  try {
    // Placeholder implementation
    // In production, you would:
    // 1. Download the audio file
    // 2. Use Web Audio API or a library like `essentia.js` to analyze tempo
    // 3. Return detected BPM
    
    // For now, return null (BPM will be set manually or via another service)
    return null;
  } catch (error) {
    console.error('Error detecting BPM:', error);
    return null;
  }
};

/**
 * Detect musical key from audio
 * This is a placeholder - in production, use a library like `essentia.js` or `tonal`
 */
export const detectKey = async (audioUrl: string): Promise<string | null> => {
  try {
    // Placeholder implementation
    // In production, you would:
    // 1. Download the audio file
    // 2. Use audio analysis library to detect key
    // 3. Return key (e.g., "C major", "A minor")
    
    // For now, return null (key will be set manually or via another service)
    return null;
  } catch (error) {
    console.error('Error detecting key:', error);
    return null;
  }
};

/**
 * Get audio duration in seconds
 * Uses Cloudinary's video info API
 */
export const getAudioDuration = async (audioUrl: string): Promise<number> => {
  try {
    // Extract public ID from Cloudinary URL
    const publicId = extractPublicIdFromUrl(audioUrl);
    
    if (!publicId) {
      // If not a Cloudinary URL, we can't get duration easily
      // In production, you might want to use a library like `node-ffprobe` or `get-audio-duration`
      return 0;
    }

    // Get video info from Cloudinary (audio files are stored as 'video' type)
    const result = await cloudinary.api.resource(publicId, {
      resource_type: 'video',
    });

    if (result && result.duration) {
      return Math.round(result.duration);
    }

    return 0;
  } catch (error) {
    console.error('Error getting audio duration:', error);
    return 0;
  }
};

/**
 * Extract public ID from Cloudinary URL
 */
const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    // Cloudinary URL format: https://res.cloudinary.com/{cloud_name}/{resource_type}/upload/{version}/{public_id}.{format}
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  } catch (error) {
    return null;
  }
};

/**
 * Process audio file and extract metadata
 */
export interface AudioMetadata {
  duration: number;
  waveform?: number[];
  bpm?: number | null;
  key?: string | null;
  fileSize: number;
  mimeType: string;
}

export const processAudio = async (
  audioUrl: string,
  fileSize: number,
  mimeType: string
): Promise<AudioMetadata> => {
  const [duration, waveform, bpm, key] = await Promise.all([
    getAudioDuration(audioUrl),
    generateWaveform(audioUrl),
    detectBPM(audioUrl),
    detectKey(audioUrl),
  ]);

  return {
    duration,
    waveform,
    bpm,
    key,
    fileSize,
    mimeType,
  };
};

