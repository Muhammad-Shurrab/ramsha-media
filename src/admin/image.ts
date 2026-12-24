const MAX_SIDE = 1600;
/** A Firestore document holds 1 MiB and base64 adds a third, so this leaves room to spare. */
const MAX_BYTES = 480_000;

/** Shrinks a photo in the browser before upload: right-sized WebP, light enough for any visitor. */
export async function compressImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('اختر ملف صورة (JPG أو PNG أو WebP).');
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('تعذّر فتح الصورة. جرّب صيغة JPG أو PNG.');
  });
  let side = MAX_SIDE;
  for (let quality = 0.86; ; quality -= 0.1) {
    if (quality < 0.45) {
      quality = 0.76;
      side = Math.round(side * 0.75);
    }
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (!blob) throw new Error('تعذّر تجهيز الصورة.');
    if (blob.size <= MAX_BYTES || side < 500) {
      bitmap.close();
      return blob;
    }
  }
}
