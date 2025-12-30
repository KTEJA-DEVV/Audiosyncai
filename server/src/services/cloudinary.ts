import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

// Import config from config file
import cloudinaryConfig from '../config/cloudinary';

// Re-export for backward compatibility
export default cloudinary;

export const uploadAudio = async (
  fileBuffer: Buffer,
  folder: string = 'audiosync/audio'
): Promise<{ url: string; publicId: string }> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'video', // Cloudinary uses 'video' for audio files
        folder,
        format: 'mp3',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        } else {
          reject(new Error('Upload failed'));
        }
      }
    );

    const readable = new Readable();
    readable.push(fileBuffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

export const deleteAudio = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId, {
    resource_type: 'video',
  });
};

export default cloudinary;

