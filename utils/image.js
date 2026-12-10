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

// Contentful serves videos untouched (here 4K H.264 High 10, which Safari and Firefox cannot decode).
// When re-encoded copies are hosted under `baseUrl`, named by Contentful asset id, use them instead.
export const videoUrl = (url, baseUrl) => {
  const assetId = url.split('/')[4];
  return baseUrl && assetId ? `${baseUrl.replace(/\/$/, '')}/${assetId}.mp4` : `https:${url}`;
};
