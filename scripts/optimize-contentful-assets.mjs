// Shrinks the JPEG and PNG originals stored in Contentful: download, resize to 2560 px, WebP quality 90, republish the
// same asset, so every entry keeps its link. The site never asks for more than 1620 px, so nothing visible is lost.
// Videos are left alone: at 1080p and ~2.8 Mb/s, whole files came out heavier once re-encoded (H.264 CRF 24, AV1 CRF 35).
// Without --publish nothing is written to Contentful. Originals are kept in contentful-backup/ and reused by the next run.
// Usage: node --env-file=.env scripts/optimize-contentful-assets.mjs [--publish] [asset id …]
// Needs CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN, plus CONTENTFUL_MANAGEMENT_TOKEN with --publish.
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const BACKUP_DIR = 'contentful-backup';
const MAX_SIDE = 2560;
const QUALITY = 90;
const MIN_SAVING = 0.2;
const PROCESSING_ATTEMPTS = 60;

// WebP is the script's own output: skipping it makes a second run a no-op instead of a second lossy pass.
export const isCandidate = (file) => ['image/jpeg', 'image/png'].includes(file?.contentType);
export const isWorthIt = (before, after) => after <= before * (1 - MIN_SAVING);
export const webpName = (fileName) => `${path.parse(fileName).name}.webp`;

// `rotate()` bakes the EXIF orientation in before the metadata (GPS position included) is dropped.
export const optimizeImage = (bytes) =>
  sharp(bytes)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .keepIccProfile()
    .webp({ quality: QUALITY })
    .toBuffer();

const checked = async (response) => {
  if (!response.ok) throw new Error(`${response.status} ${response.url}: ${await response.text()}`);
  return response;
};

// Replaces the file of one published asset. The live version only changes at the last call, so a failure before it
// leaves the site as it was. Returns why the asset was skipped, or undefined once published.
export const republishAsset = async (id, bytes, { space, token, fetcher = fetch, wait = sleep }) => {
  const url = `https://api.contentful.com/spaces/${space}/environments/master/assets/${id}`;
  const call = async (target, { version, ...init } = {}) =>
    checked(await fetcher(target, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/vnd.contentful.management.v1+json',
        ...(version && { 'X-Contentful-Version': String(version) }),
        ...init.headers,
      },
    }));

  const asset = await (await call(url)).json();
  if (asset.sys.version !== asset.sys.publishedVersion + 1) return 'has unpublished changes';
  const locales = Object.keys(asset.fields.file);
  if (locales.length !== 1) return 'has one file per locale';
  const [locale] = locales;

  const upload = await (await call(`https://upload.contentful.com/spaces/${space}/uploads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: bytes,
  })).json();
  const file = {
    contentType: 'image/webp',
    fileName: webpName(asset.fields.file[locale].fileName),
    uploadFrom: { sys: { type: 'Link', linkType: 'Upload', id: upload.sys.id } },
  };
  const updated = await (await call(url, {
    method: 'PUT',
    version: asset.sys.version,
    body: JSON.stringify({ fields: { ...asset.fields, file: { [locale]: file } } }),
  })).json();
  await call(`${url}/files/${locale}/process`, { method: 'PUT', version: updated.sys.version });

  for (let attempt = 0; attempt < PROCESSING_ATTEMPTS; attempt++) {
    await wait(1000);
    const current = await (await call(url)).json();
    if (current.fields.file[locale].url) {
      await call(`${url}/published`, { method: 'PUT', version: current.sys.version });
      return undefined;
    }
  }
  throw new Error(`Contentful did not finish processing asset ${id}`);
};

const fileSize = (file) => stat(file).then(({ size }) => size, () => undefined);

// The download is written under a temporary name, so an interrupted run never leaves half an original as the backup.
const originalBytes = async (id, file) => {
  const target = path.join(BACKUP_DIR, id, path.basename(file.fileName));
  if ((await fileSize(target)) === file.details.size) return readFile(target);
  const bytes = Buffer.from(await (await checked(await fetch(`https:${file.url}`))).arrayBuffer());
  if (bytes.length !== file.details.size) throw new Error(`Asset ${id}: ${bytes.length} bytes received, ${file.details.size} expected`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(`${target}.part`, bytes);
  await rename(`${target}.part`, target);
  return bytes;
};

const megabytes = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;

const main = async (args) => {
  const publish = args.includes('--publish');
  const ids = args.filter((arg) => !arg.startsWith('--'));
  const { CONTENTFUL_SPACE_ID: space, CONTENTFUL_ACCESS_TOKEN: readToken, CONTENTFUL_MANAGEMENT_TOKEN: token } = process.env;
  if (!space || !readToken || (publish && !token)) {
    throw new Error('Set CONTENTFUL_SPACE_ID, CONTENTFUL_ACCESS_TOKEN and, with --publish, CONTENTFUL_MANAGEMENT_TOKEN');
  }

  // shortcut: one page of 1000 assets, add paging beyond that (178 today).
  const { items } = await (await checked(await fetch(
    `https://cdn.contentful.com/spaces/${space}/environments/master/assets?limit=1000`,
    { headers: { Authorization: `Bearer ${readToken}` } },
  ))).json();
  const candidates = items.filter(({ sys, fields }) => isCandidate(fields.file) && (!ids.length || ids.includes(sys.id)));

  let before = 0;
  let after = 0;
  for (const { sys, fields } of candidates) {
    const original = await originalBytes(sys.id, fields.file);
    const optimized = await optimizeImage(original);
    const skipped = !isWorthIt(original.length, optimized.length)
      ? 'already light'
      : publish ? await republishAsset(sys.id, optimized, { space, token }) : undefined;
    console.log(`${sys.id} ${megabytes(original.length)} → ${megabytes(optimized.length)} ${skipped ? `skipped: ${skipped}` : publish ? 'published' : 'would publish'}  ${fields.title}`);
    if (skipped) continue;
    before += original.length;
    after += optimized.length;
  }
  console.log(`${publish ? 'Published' : 'Dry run, nothing published'}: ${megabytes(before)} → ${megabytes(after)} (${candidates.length} images checked)`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
