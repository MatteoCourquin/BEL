import { existsSync } from 'node:fs';
import path from 'node:path';

export const VIDEO_DIR = 'public/videos';

// Asset id plus Contentful's file hash: a video replaced in Contentful gets a new name, so an old copy is never shown.
export const videoCopyName = (url) => {
  const [, , , , assetId, hash] = url.split('/');
  return `${assetId}-${hash}.mp4`;
};

// Contentful's free plan stops at 50 GB of downloads a month, about 3,000 plays: the site serves its own copy, made by
// scripts/sync-videos.mjs. A video without a copy yet (just added or replaced) plays from Contentful.
export const videoUrl = (url, dir = VIDEO_DIR) => {
  const name = videoCopyName(url);
  return existsSync(path.join(dir, name)) ? `/videos/${name}` : `https:${url}`;
};
