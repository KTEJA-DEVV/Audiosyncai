import { v2 as cloudinary } from 'cloudinary';

/**
 * Cloudinary Configuration
 * Configured from environment variables
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
  secure: true, // Use HTTPS
});

/**
 * Verify Cloudinary configuration
 */
export const verifyCloudinaryConfig = (): boolean => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    console.warn('⚠️  Cloudinary configuration is incomplete. Audio uploads will fail.');
    return false;
  }

  return true;
};

export default cloudinary;

