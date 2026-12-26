const TARGET_WIDTH = 400;
const TARGET_HEIGHT = 300;
const JPEG_QUALITY = 0.72;
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Mengompres & memotong foto menu (rasio 4:3) di browser agar ringan
 * disimpan langsung di Cloud Firestore maupun localStorage.
 */
export async function compressMenuImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, WebP).');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ukuran foto terlalu besar. Maksimal 10 MB sebelum dikompres.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
    image.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = TARGET_WIDTH;
  canvas.height = TARGET_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }

  // Background putih agar gambar PNG transparan tetap rapi
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

  // Center-crop mengikuti rasio 4:3 (object-cover)
  const targetRatio = TARGET_WIDTH / TARGET_HEIGHT;
  const srcRatio = img.width / img.height;

  let sx = 0;
  let sy = 0;
  let sWidth = img.width;
  let sHeight = img.height;

  if (srcRatio > targetRatio) {
    sWidth = img.height * targetRatio;
    sx = (img.width - sWidth) / 2;
  } else if (srcRatio < targetRatio) {
    sHeight = img.width / targetRatio;
    sy = (img.height - sHeight) / 2;
  }

  ctx.drawImage(
    img,
    sx,
    sy,
    sWidth,
    sHeight,
    0,
    0,
    TARGET_WIDTH,
    TARGET_HEIGHT
  );

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}
