import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Gets the directory path for file caching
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
          // Ignore if read-only filesystem
        }
      }
    }
  }

  return storageDir;
}

// Converts base64 string to an instant Data URI and caches file to disk
export async function saveBase64Image(base64Data, filenamePrefix = 'gen', extension = 'webp') {
  let cleanBase64 = base64Data;
  let determinedExt = extension;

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
    console.log('File cache skipped:', err.message);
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

// Converts Buffer to Data URI and caches file to disk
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
    console.log('File cache skipped:', err.message);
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

// Reads image file from local cache
export async function getImageFromStorage(filename) {
  try {
    const storageDir = path.resolve(getStorageDirectory());
    const safeFilename = path.basename(filename);
    const resolvedPath = path.resolve(storageDir, safeFilename);

    if (!resolvedPath.startsWith(storageDir) || !fs.existsSync(resolvedPath)) {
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

// Deletes image file from disk
export async function deleteImageFromStorage(filename) {
  try {
    const storageDir = path.resolve(getStorageDirectory());
    const safeFilename = path.basename(filename);
    const resolvedPath = path.resolve(storageDir, safeFilename);

    if (resolvedPath.startsWith(storageDir) && fs.existsSync(resolvedPath)) {
      await fs.promises.unlink(resolvedPath);
      return true;
    }
  } catch {
    // Ignore error
  }
  return false;
}
