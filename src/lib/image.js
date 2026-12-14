import { absoluteAssetUrl } from './seo.js';

// Contentful originals weigh 8-12 MB: always request a resized, compressed rendition.
// `ratio` (width / height) crops to a fixed aspect so every srcset candidate has the same shape.
export const contentfulImage = (url, { width, ratio, quality = 70, format = 'webp' } = {}) => {
  const params = new URLSearchParams({ fm: format, q: String(quality) });
  if (width) params.set('w', String(width));
  if (width && ratio) {
    params.set('h', String(Math.round(width / ratio)));
    params.set('fit', 'fill');
  }
  return `${absoluteAssetUrl(url)}?${params}`;
};

export const contentfulSrcset = (url, widths, options = {}) =>
  widths.map((width) => `${contentfulImage(url, { ...options, width })} ${width}w`).join(', ');

// Contentful asset details carry the original pixel size; videos and other files have none.
export const imageRatio = (details) => {
  const { width, height } = details?.image || {};
  return width && height ? Math.round((width / height) * 1000) / 1000 : undefined;
};

// Contentful shrinks a photo to a 1x1 palette PNG: its only palette entry is the photo's overall colour.
export const pngPaletteColor = (bytes) => {
  const PLTE = [0x50, 0x4c, 0x54, 0x45];
  for (let i = 8; i + 7 < bytes.length; i++) {
    if (PLTE.every((byte, k) => bytes[i + k] === byte)) {
      return `#${[...bytes.slice(i + 4, i + 7)].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    }
  }
  return undefined;
};

// Painted behind a photo until it arrives, so a slow image never leaves a blank box.
// Cached at module level: every prerendered route reuses it, one request per photo per build.
const colorCache = new Map();
export const averageColor = (url, fetcher = fetch) => {
  if (!colorCache.has(url)) {
    colorCache.set(url, fetcher(`${absoluteAssetUrl(url)}?fm=png&w=1&h=1`)
      .then((response) => (response.ok ? response.arrayBuffer() : undefined))
      .then((buffer) => buffer && pngPaletteColor(new Uint8Array(buffer)))
      .catch(() => undefined));
  }
  return colorCache.get(url);
};

// Contentful serves videos untouched (here 4K H.264 High 10, which Safari and Firefox cannot decode).
// When re-encoded copies are hosted under `baseUrl`, named by Contentful asset id, use them instead.
export const videoUrl = (url, baseUrl) => {
  const assetId = url.split('/')[4];
  return baseUrl && assetId ? `${baseUrl.replace(/\/$/, '')}/${assetId}.mp4` : `https:${url}`;
};
