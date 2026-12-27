import type { ImageMetadata } from 'astro';
import credits from '../data/photo-credits.json';

// Site photos: the owner's own set plus Pexels, Unsplash and Wikimedia Commons photos.
// Sources and licences: src/data/photo-credits.json and /photo-credits.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/photos/*.jpg', { eager: true });

export type PhotoName = keyof typeof credits;

export function photo(name: PhotoName) {
  const file = files[`../assets/images/photos/${name}.jpg`];
  if (!file) throw new Error(`Missing photo: ${name}`);
  return { image: file.default, alt: credits[name].alt };
}

export const PHOTO_CREDITS = credits;

/** Short visible credit ("Photo: Name"), or an empty string when no photographer is named. */
export function photoCredit(name: PhotoName) {
  const author = credits[name].author;
  return author ? `Photo: ${author}` : '';
}
