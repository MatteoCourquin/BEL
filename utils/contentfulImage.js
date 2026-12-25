// Contentful Images API: https://www.contentful.com/developers/docs/references/images-api/
const DEFAULT_QUALITY = 80;
const DEFAULT_FIT = 'fill';
const DEFAULT_FORMAT = 'webp';

export const PROJECT_CARD_IMAGE = {
  width: 448,
  height: 448,
  quality: DEFAULT_QUALITY,
};

export const PROJECT_CARD_IMAGE_2X = {
  width: 896,
  height: 896,
  quality: DEFAULT_QUALITY,
};

export const PROJECT_CARD_IMAGE_3X = {
  width: 1344,
  height: 1344,
  quality: DEFAULT_QUALITY,
};

const toAbsoluteUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('//')) return `https:${url}`;
  return url;
};

export const contentfulImageUrl = (url, { width, height, quality = DEFAULT_QUALITY, fit = DEFAULT_FIT, format = DEFAULT_FORMAT } = {}) => {
  const absolute = toAbsoluteUrl(url);
  if (!absolute) return '';

  const params = new URLSearchParams();
  if (width) params.set('w', String(width));
  if (height) params.set('h', String(height));
  if (width && height) params.set('fit', fit);
  if (format) params.set('fm', format);
  if (quality) params.set('q', String(quality));

  const query = params.toString();
  if (!query) return absolute;

  const separator = absolute.includes('?') ? '&' : '?';
  return `${absolute}${separator}${query}`;
};

export const contentfulImageSrcset = (url, variants, options = {}) =>
  variants
    .map((variant) => `${contentfulImageUrl(url, { ...options, ...variant })} ${variant.width}w`)
    .join(', ');
