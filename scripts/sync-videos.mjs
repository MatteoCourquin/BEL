// Copies the project videos from Contentful into public/videos/, byte for byte, and removes the copies no project uses.
// Run it after adding or replacing a video in Contentful, then commit public/videos/. Copies already there are kept.
// Usage: yarn videos (reads CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN from .env)
import { mkdir, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { VIDEO_DIR, videoCopyName } from '../src/lib/video.js';

const checked = (response) => {
  if (!response.ok) throw new Error(`${response.status} ${response.url}`);
  return response;
};

// The videos linked from a published project, each once.
export const projectVideos = ({ items, includes }) => {
  const assets = new Map((includes?.Asset || []).map((asset) => [asset.sys.id, asset.fields.file]));
  const ids = new Set(items.map(({ fields }) => fields.video?.sys.id).filter(Boolean));
  return [...ids].map((id) => assets.get(id)).filter((file) => file?.contentType === 'video/mp4')
    .map(({ url, details }) => ({ url, size: details.size, name: videoCopyName(url) }));
};

const fileSize = (file) => stat(file).then(({ size }) => size, () => undefined);

const main = async () => {
  const { CONTENTFUL_SPACE_ID: space, CONTENTFUL_ACCESS_TOKEN: token } = process.env;
  const videos = projectVideos(await checked(await fetch(
    `https://cdn.contentful.com/spaces/${space}/environments/master/entries?content_type=projets&include=1&limit=1000`,
    { headers: { Authorization: `Bearer ${token}` } },
  )).json());
  if (!videos.length) throw new Error('Contentful returned no project video: nothing changed');

  await mkdir(VIDEO_DIR, { recursive: true });
  for (const { url, size, name } of videos) {
    const target = path.join(VIDEO_DIR, name);
    if ((await fileSize(target)) === size) continue;
    const bytes = Buffer.from(await checked(await fetch(`https:${url}`)).arrayBuffer());
    if (bytes.length !== size) throw new Error(`${name}: ${bytes.length} bytes received, ${size} expected`);
    await writeFile(`${target}.part`, bytes);
    await rename(`${target}.part`, target);
    console.log(`added ${name} (${(size / 1e6).toFixed(1)} MB)`);
  }

  const used = new Set(videos.map(({ name }) => name));
  for (const name of await readdir(VIDEO_DIR)) {
    if (used.has(name)) continue;
    await rm(path.join(VIDEO_DIR, name));
    console.log(`removed ${name}`);
  }
  console.log(`${videos.length} videos, ${(videos.reduce((sum, { size }) => sum + size, 0) / 1e6).toFixed(0)} MB`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
