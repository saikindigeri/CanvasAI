/**
 * Hybrid Image Storage Service
 * ----------------------------
 * Supports seamless Base64 Data URIs (100% reliable on Vercel / serverless deployments)
 * while also caching binary files to disk storage when running locally or on persistent servers.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

/**
 * Resolves the absolute path to the storage directory safely.
 * 
 * @returns {string} Absolute path to storage directory
 */
export function getStorageDirectory() {
  const isVercel = process.env.VERCEL === '1' || (process.env.NODE_ENV === 'production' && !process.env.STORAGE_PATH);
  const customPath = process.env.STORAGE_PATH;

  let storageDir;
  if (customPath) {
    storageDir = path.isAbsolute(customPath) ? customPath : path.join(process.cwd(), customPath);
  } else if (isVercel) {
    storageDir = path.join('/tmp', 'storage');
  } else {
    storageDir = path.join(process.cwd(), 'storage');
  }

  if (!fs.existsSync(storageDir)) {
    try {
      fs.mkdirSync(storageDir, { recursive: true });
    } catch {
      storageDir = path.join('/tmp', 'storage');
      if (!fs.existsSync(storageDir)) {
        try {
          fs.mkdirSync(storageDir, { recursive: true });
        } catch {
          // In-memory only
        }
      }
    }
  }

  return storageDir;
}

/**
 * Saves a base64 encoded image string and returns an instant, deployment-safe image URL.
 * 
 * @param {string} base64Data - Raw or data-URI formatted base64 image
 * @param {string} [filenamePrefix='gen'] - Prefix for generated file name
 * @param {string} [extension='webp'] - File extension (webp, jpg, png)
 * @returns {Promise<Object>} File metadata (filename, filePath, url, dataUri, sizeBytes, mimeType)
 */
export async function saveBase64Image(base64Data, filenamePrefix = 'gen', extension = 'webp') {
  let cleanBase64 = base64Data;
  let determinedExt = extension;

  // If a data URI header exists (e.g. data:image/png;base64,...), extract format and clean data
  if (base64Data.startsWith('data:')) {
    const matches = base64Data.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
    if (matches) {
      determinedExt = matches[1] === 'jpeg' ? 'jpg' : matches[1];
      cleanBase64 = matches[2];
    } else {
      cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, '');
    }
  }

  const mimeType =
    determinedExt === 'png'
      ? 'image/png'
      : determinedExt === 'jpg' || determinedExt === 'jpeg'
      ? 'image/jpeg'
      : 'image/webp';

  const dataUri = `data:${mimeType};base64,${cleanBase64}`;
  const buffer = Buffer.from(cleanBase64, 'base64');
  const uniqueId = crypto.randomBytes(6).toString('hex');
  const filename = `${filenamePrefix}_${Date.now()}_${uniqueId}.${determinedExt}`;

  let filePath = '';
  try {
    const storageDir = getStorageDirectory();
    filePath = path.join(storageDir, filename);
    await fs.promises.writeFile(filePath, buffer);
  } catch (err) {
    // Disk write error is non-fatal; dataUri guarantees delivery
    console.warn('[Storage] Local write fallback:', err.message);
  }

  return {
    filename,
    filePath,
    url: dataUri,
    dataUri,
    sizeBytes: buffer.length,
    mimeType,
  };
}

/**
 * Saves an image Buffer and returns an instant, deployment-safe image URL.
 * 
 * @param {Buffer} buffer - Binary image buffer
 * @param {string} [filenamePrefix='gen'] - Filename prefix
 * @param {string} [extension='webp'] - Target file extension
 * @returns {Promise<Object>} File metadata
 */
export async function saveBufferImage(buffer, filenamePrefix = 'gen', extension = 'webp') {
  const cleanBase64 = buffer.toString('base64');
  const mimeType =
    extension === 'png'
      ? 'image/png'
      : extension === 'jpg' || extension === 'jpeg'
      ? 'image/jpeg'
      : 'image/webp';

  const dataUri = `data:${mimeType};base64,${cleanBase64}`;
  const uniqueId = crypto.randomBytes(6).toString('hex');
  const filename = `${filenamePrefix}_${Date.now()}_${uniqueId}.${extension}`;

  let filePath = '';
  try {
    const storageDir = getStorageDirectory();
    filePath = path.join(storageDir, filename);
    await fs.promises.writeFile(filePath, buffer);
  } catch (err) {
    console.warn('[Storage] Local write fallback:', err.message);
  }

  return {
    filename,
    filePath,
    url: dataUri,
    dataUri,
    sizeBytes: buffer.length,
    mimeType,
  };
}

/**
 * Reads an image from local storage with security checks preventing path traversal attacks.
 * 
 * @param {string} filename - Name of file to retrieve
 * @returns {Promise<{ buffer: Buffer, mimeType: string } | null>} Image binary and MIME type
 */
export async function getImageFromStorage(filename) {
  try {
    const storageDir = path.resolve(getStorageDirectory());
    const safeFilename = path.basename(filename);
    const resolvedPath = path.resolve(storageDir, safeFilename);

    if (!resolvedPath.startsWith(storageDir)) {
      console.warn(`[Storage Security] Path traversal blocked: ${filename}`);
      return null;
    }

    if (!fs.existsSync(resolvedPath)) {
      return null;
    }

    const buffer = await fs.promises.readFile(resolvedPath);
    const ext = path.extname(safeFilename).toLowerCase().replace('.', '');
    const mimeType =
      ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/webp';

    return { buffer, mimeType };
  } catch {
    return null;
  }
}

/**
 * Deletes an image file safely from disk.
 * 
 * @param {string} filename - Filename to remove
 * @returns {Promise<boolean>} True if file was deleted
 */
export async function deleteImageFromStorage(filename) {
  try {
    const storageDir = path.resolve(getStorageDirectory());
    const safeFilename = path.basename(filename);
    const resolvedPath = path.resolve(storageDir, safeFilename);

    if (!resolvedPath.startsWith(storageDir)) {
      return false;
    }

    if (fs.existsSync(resolvedPath)) {
      await fs.promises.unlink(resolvedPath);
      return true;
    }
  } catch {
    // Ignore deletion error
  }

  return false;
}
