import { environment } from '../../../environments/environment';

/** The website that serves paths such as /team/photo.jpg; the admin portal has its own origin */
const SITE_ORIGIN = environment.apiUrl.replace(/\/api\/?$/, '');

export function siteImageSrc(image?: string): string {
  const value = image?.trim() ?? '';
  if (!value || /^(https?:|data:|\/\/)/i.test(value)) return value;
  return `${SITE_ORIGIN}/${value.replace(/^\//, '')}`;
}

/**
 * Returns the file as it is if it is already under maxBytes, otherwise a smaller JPEG of it. Photos
 * straight from a phone or camera are usually several MB.
 */
export async function shrinkImage(file: File, maxBytes: number): Promise<File> {
  if (file.size < maxBytes) return file;

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const name = file.name.replace(/\.\w+$/, '') + '.jpg';

  for (let width = Math.min(bitmap.width, 2000); width >= 500; width = Math.round(width * 0.75)) {
    canvas.width = width;
    canvas.height = Math.round((bitmap.height * width) / bitmap.width);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (blob && blob.size < maxBytes) return new File([blob], name, { type: 'image/jpeg' });
  }
  throw new Error('This image is too large. Choose a smaller one.');
}
