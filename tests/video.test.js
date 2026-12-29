import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { projectVideos } from '../scripts/sync-videos.mjs';
import { videoCopyName, videoUrl } from '../src/lib/video.js';

const CONTENTFUL = '//videos.ctfassets.net/2e7v1br887hi/2VLEchPqXP0x8OPOKu3nJa/f686/Caden_City_Park.mp4';

test('videoUrl uses the site copy when there is one, Contentful otherwise', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'videos-'));
  t.after(() => rm(dir, { recursive: true }));
  assert.equal(videoUrl(CONTENTFUL, dir), `https:${CONTENTFUL}`);
  await writeFile(path.join(dir, '2VLEchPqXP0x8OPOKu3nJa-f686.mp4'), '');
  assert.equal(videoUrl(CONTENTFUL, dir), '/videos/2VLEchPqXP0x8OPOKu3nJa-f686.mp4');
  const replaced = CONTENTFUL.replace('f686', 'a001');
  assert.equal(videoUrl(replaced, dir), `https:${replaced}`);
});

test('projectVideos lists each project video once and ignores other files', () => {
  const asset = (id, contentType) => ({ sys: { id }, fields: { file: { contentType, url: `//videos.ctfassets.net/s/${id}/h1/film.mp4`, details: { size: 10 } } } });
  const project = (id) => ({ fields: id ? { video: { sys: { id } } } : {} });
  const url = '//videos.ctfassets.net/s/a/h1/film.mp4';
  assert.deepEqual(projectVideos({
    items: [project('a'), project('a'), project(), project('photo'), project('unpublished')],
    includes: { Asset: [asset('a', 'video/mp4'), asset('photo', 'image/webp'), asset('unused', 'video/mp4')] },
  }), [{ url, size: 10, name: videoCopyName(url) }]);
});
