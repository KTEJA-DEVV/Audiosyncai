import { Request, Response, NextFunction } from 'express';
import multer, { FileFilterCallback } from 'multer';
import { AuthRequest } from './auth';

/**
 * File filter for audio files
 */
const audioFileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  // Allowed audio MIME types
  const allowedMimes = [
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

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only audio files are allowed.'));
  }
};

/**
 * Multer storage configuration
 * Store files in memory for processing before upload to Cloudinary
 */
const storage = multer.memoryStorage();

/**
 * Multer configuration
 */
const upload = multer({
  storage,
  fileFilter: audioFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max file size
  },
});

/**
 * Middleware for single audio file upload
 */
export const uploadAudio = upload.single('audio');

/**
 * Middleware for multiple audio file uploads
 */
export const uploadMultipleAudio = upload.array('audio', 10); // Max 10 files

/**
 * Error handler for multer errors
 */
export const handleUploadError = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        success: false,
        error: { message: 'File size exceeds 50MB limit' },
      });
      return;
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      res.status(400).json({
        success: false,
        error: { message: 'Too many files. Maximum 10 files allowed.' },
      });
      return;
    }
    res.status(400).json({
      success: false,
      error: { message: err.message },
    });
    return;
  }

  if (err) {
    res.status(400).json({
      success: false,
      error: { message: err.message || 'File upload error' },
    });
    return;
  }

  next();
};

