const SAFE_RECEIPT_DATA_URL_RE =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function isValidReceiptDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > 2_000_000) return false;
  return SAFE_RECEIPT_DATA_URL_RE.test(value);
}

export function splitDataUrlPayload(dataUrl: string): {
  mimeType: string;
  base64Data: string;
} | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(0, commaIdx);
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mimeType = mimeMatch ? mimeMatch[1].toLowerCase() : 'image/jpeg';
  const base64Data = dataUrl.slice(commaIdx + 1);
  if (!base64Data) return null;
  return { mimeType, base64Data };
}

export async function compressReceiptImage(
  file: File,
  maxDimension: number = 900,
  quality: number = 0.72
): Promise<string> {
  const allowedInputTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedInputTypes.includes(file.type.toLowerCase())) {
    throw new Error('Please upload a JPG, PNG, or WebP receipt photo.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Receipt photo must be smaller than 10 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image compression is unavailable in this browser.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const compressed = canvas.toDataURL('image/jpeg', quality);
    if (!isValidReceiptDataUrl(compressed)) {
      throw new Error('Compressed receipt exceeded local storage size limit.');
    }
    return compressed;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
