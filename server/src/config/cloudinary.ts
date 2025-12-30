import { v2 as cloudinary } from 'cloudinary';
import config from './index';

/**
 * Cloudinary Configuration
 * Configured from centralized config
 */
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true, // Use HTTPS
});

/**
 * Verify Cloudinary configuration
 */
export const verifyCloudinaryConfig = (): boolean => {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;

  if (!cloudName || !apiKey || !apiSecret) {
    console.warn('⚠️  Cloudinary configuration is incomplete. Audio uploads will fail.');
    return false;
  }

  return true;
};

export default cloudinary;

