import { API_BASE_URL } from '../services/api.config';

export function getImageUrl(
  imageUrls: string[] | null | undefined,
  fallbackText: string = 'DALEEL',
): string {
  const images = Array.isArray(imageUrls) ? imageUrls : [];
  const firstImage = images.find((imageUrl) => !!imageUrl && imageUrl.trim().length > 0);

  return resolveImageUrl(firstImage, fallbackText);
}

export function resolveImageUrl(
  imageUrl: string | null | undefined,
  fallbackText: string = 'DALEEL',
): string {
  if (!imageUrl || imageUrl.trim().length === 0) {
    return `https://placehold.co/800x500/e9eef3/627d98?text=${encodeURIComponent(fallbackText)}`;
  }

  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  if (imageUrl.startsWith('/')) {
    return `${API_BASE_URL}${imageUrl}`;
  }

  return `${API_BASE_URL}/${imageUrl}`;
}
