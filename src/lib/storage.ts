import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from './firebase';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

export interface UploadResult {
  url: string;
  path: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return `"${file.name}" must be a JPEG, PNG, or WebP image.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
}

export async function uploadImageToStorage(
  folder: 'services' | 'profiles',
  userId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${userId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise<UploadResult>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        const msg = error?.message || 'Upload failed';
        if (msg.includes('storage/unauthorized') || msg.includes('permission')) {
          reject(
            new Error(
              'Firebase Storage permission denied. Ensure Firebase Storage is enabled and storage.rules are deployed.'
            )
          );
          return;
        }
        if (msg.includes('storage/retry-limit-exceeded') || msg.includes('network')) {
          reject(
            new Error(
              'Could not reach Firebase Storage. Make sure Storage is activated in your Firebase Console.'
            )
          );
          return;
        }
        reject(new Error(`Photo upload failed: ${msg}`));
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({ url, path: storagePath });
        } catch (err) {
          reject(
            new Error(
              err instanceof Error ? err.message : 'Failed to get uploaded image download URL.'
            )
          );
        }
      }
    );
  });
}

export async function deleteImageFromStorage(urlOrPath: string): Promise<void> {
  if (!urlOrPath || urlOrPath.startsWith('/src/assets/')) {
    return;
  }
  try {
    const fileRef = ref(storage, urlOrPath);
    await deleteObject(fileRef);
  } catch {
    // Ignore already-deleted or external assets
  }
}
