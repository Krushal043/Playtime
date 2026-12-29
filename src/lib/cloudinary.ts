import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Injects f_auto,q_auto into Cloudinary delivery URLs to cut image/video bandwidth.
 */
export function optimizeCloudinaryUrl(url?: string): string {
  if (!url || typeof url !== 'string') return url || '';
  if (!url.includes('res.cloudinary.com/') || !url.includes('/upload/')) {
    return url;
  }
  const [prefix, rest] = url.split('/upload/');
  if (!rest || rest.startsWith('f_auto') || rest.includes('/f_auto,')) {
    return url;
  }
  return `${prefix}/upload/f_auto,q_auto/${rest}`;
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  resource_type: string;
  format?: string;
  width?: number;
  height?: number;
  duration?: number;
  bytes?: number;
}

/**
 * Verifies the actual binary magic bytes of an uploaded file Buffer
 * so spoofed extensions or MIME headers are rejected.
 */
export function detectMediaTypeFromMagicBytes(
  buffer: Buffer
): 'image' | 'video' | null {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image';
  }
  // GIF: GIF87a / GIF89a
  const ascii4 = buffer.subarray(0, 4).toString('ascii');
  if (ascii4 === 'GIF8') {
    return 'image';
  }
  // WEBP: RIFF....WEBP
  if (
    ascii4 === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image';
  }
  // MP4 / MOV: ....ftyp
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    return 'video';
  }
  // WebM / Matroska: 1A 45 DF A3
  if (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  ) {
    return 'video';
  }

  return null;
}

/**
 * Uploads a Buffer to isolated Cloudinary storage with a random UUID filename
 * and server-side re-encoding / metadata stripping for images.
 */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    folder?: string;
    resource_type?: 'image' | 'video';
    filename?: string;
  } = {}
): Promise<CloudinaryUploadResult> {
  const { folder = 'raftaar', resource_type = 'image' } = options;
  const randomPublicId = crypto.randomUUID();

  return new Promise((resolve, reject) => {
    const uploadOptions: Record<string, any> = {
      folder,
      resource_type,
      public_id: randomPublicId,
      use_filename: false,
      unique_filename: false,
      overwrite: false,
    };

    // Re-encode images & strip EXIF / embedded metadata
    if (resource_type === 'image') {
      uploadOptions.transformation = [
        { flags: 'strip_profile', quality: 'auto:good', fetch_format: 'auto' },
      ];
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error('Upload failed with no result from Cloudinary'));
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          resource_type: result.resource_type,
          format: result.format,
          width: result.width,
          height: result.height,
          duration: result.duration,
          bytes: result.bytes,
        });
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Generates an upload signature for direct browser uploads to Cloudinary
 */
export function generateCloudinarySignature(paramsToSign: Record<string, any>) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
  return cloudinary.utils.api_sign_request(paramsToSign, apiSecret);
}

export default cloudinary;
