import type { ImageMetadata } from 'astro';

// Look up photos by file name, so data files can refer to "reception.jpg".
const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/images/*.{jpg,png}', { eager: true });
const portraits = import.meta.glob<{ default: ImageMetadata }>('../assets/team/*.jpg', { eager: true });

function find(set: typeof photos, folder: string, file: string): ImageMetadata {
  const hit = set[`../assets/${folder}/${file}`];
  if (!hit) throw new Error(`Image not found: src/assets/${folder}/${file}`);
  return hit.default;
}

export const photo = (file: string) => find(photos, 'images', file);
export const portrait = (file: string) => find(portraits, 'team', file);
