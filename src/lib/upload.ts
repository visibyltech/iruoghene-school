import { auth } from './firebase';

export type UploadKind = 'gallery' | 'news_cover' | 'admission_doc';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Error reading selected file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageIfNeeded(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  if (!file.type.startsWith('image/')) {
    const dataUrl = await fileToDataUrl(file);
    return { dataUrl, mimeType: file.type };
  }

  const rawDataUrl = await fileToDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDimension = 1400;
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl: rawDataUrl, mimeType: file.type });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const compressed = canvas.toDataURL(outputMime, 0.82);
      resolve({ dataUrl: compressed, mimeType: outputMime });
    };
    img.onerror = () => resolve({ dataUrl: rawDataUrl, mimeType: file.type });
    img.src = rawDataUrl;
  });
}

export async function uploadSchoolFile(
  file: File,
  kind: UploadKind,
): Promise<{ url: string; mimeType: string; sizeBytes: number }> {
  const allowedTypes =
    kind === 'admission_doc'
      ? ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
      : ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      kind === 'admission_doc'
        ? 'Please upload a JPEG, PNG, WebP image or PDF document.'
        : 'Gallery and news photographs must be JPEG, PNG, or WebP images.',
    );
  }

  if (file.size > 8 * 1024 * 1024) {
    throw new Error('File is too large. Maximum original file size is 8 MB.');
  }

  const { dataUrl, mimeType } = await compressImageIfNeeded(file);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (kind === 'gallery' || kind === 'news_cover') {
    const token = await auth.currentUser?.getIdToken();
    if (!token) {
      throw new Error('Please sign in as an administrator before uploading photographs.');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      kind,
      mimeType,
      dataBase64: dataUrl,
      originalName: file.name,
    }),
  });

  const payload = (await res.json()) as {
    url?: string;
    mimeType?: string;
    sizeBytes?: number;
    error?: string;
  };

  if (!res.ok || !payload.url) {
    throw new Error(payload.error || 'Upload failed.');
  }

  return {
    url: payload.url,
    mimeType: payload.mimeType || mimeType,
    sizeBytes: payload.sizeBytes || file.size,
  };
}
