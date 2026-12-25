import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleFromEntry, blogPostFromEntry, createContentStore, projectFromEntry, richTextToHtml, richTextToText } from '../src/lib/contentful.js';

const text = (value) => ({ nodeType: 'text', value });
const link = (uri, value) => ({ nodeType: 'hyperlink', data: { uri }, content: [text(value)] });
const paragraph = (...content) => ({ nodeType: 'paragraph', content });

const description = [
  paragraph(text('Voirie & réseaux à '), link('https://example.com/?a=1&b=2', 'Vannes'), text('.')),
  paragraph(text('Livré en 2024.')),
];

test('rich text becomes one escaped paragraph per block, links open in a new tab', () => {
  assert.equal(
    richTextToHtml(description),
    '<p class="pb-4">Voirie &amp; réseaux à <a class="link" target="_blank" href="https://example.com/?a=1&amp;b=2">Vannes</a>.</p>'
      + '<p class="pb-4">Livré en 2024.</p>',
  );
});

test('text Contentful stores is never read as markup', () => {
  assert.equal(richTextToHtml([paragraph(text('<script>alert(1)</script>'))]), '<p class="pb-4">&lt;script&gt;alert(1)&lt;/script&gt;</p>');
});

test('rich text becomes one plain line, link text kept', () => {
  assert.equal(richTextToText(description), 'Voirie & réseaux à Vannes. Livré en 2024.');
});

test('a node that is neither text nor link is dropped', () => {
  assert.equal(richTextToHtml([paragraph({ nodeType: 'embedded-entry-inline', content: [] }, text('ok'))]), '<p class="pb-4">ok</p>');
});

const photo = (url, width, height) => ({ fields: { file: { url, details: { image: { width, height } } } } });
const projectEntry = (name, extra = {}) => ({ fields: { name, date: '2024-05-01', tags: 'Voirie', description: { content: description }, ...extra }, sys: { updatedAt: '2024-06-01T10:00:00Z' } });

test('a project entry maps to the fields the pages render', () => {
  const project = projectFromEntry(
    projectEntry('  Vannes   Diro ', { photos: [photo('//images.ctfassets.net/a.jpg', 1600, 900)], video: { fields: { file: { url: '//videos.ctfassets.net/v.mp4' } } } }),
    'vannes-diro',
  );
  assert.equal(project.title, 'Vannes Diro');
  assert.equal(project.slug, 'vannes-diro');
  assert.equal(project.updatedAt, '2024-06-01T10:00:00Z');
  assert.deepEqual(project.photos, ['//images.ctfassets.net/a.jpg']);
  assert.deepEqual(project.photoRatios, [1.778]);
  assert.equal(project.video, '//videos.ctfassets.net/v.mp4');
  assert.equal(project.shortdescription, 'Voirie & réseaux à Vannes. Livré en 2024.');
});

test('a project without photos or video still maps', () => {
  const project = projectFromEntry(projectEntry('Arradon'), 'arradon');
  assert.deepEqual(project.photos, []);
  assert.deepEqual(project.photoRatios, []);
  assert.equal(project.video, undefined);
});

test('an article without photo gets an empty photo url', () => {
  const article = articleFromEntry({ fields: { title: 'T', subtitle: 'S', date: '2024-01-01', content: { content: description } } });
  assert.equal(article.photo, '');
  assert.match(article.content, /^<p class="pb-4">/);
});

const fakeClient = (itemsByType) => {
  const calls = [];
  return {
    calls,
    getEntries: async (query) => {
      calls.push(query.content_type);
      return { items: itemsByType[query.content_type] ?? [] };
    },
  };
};

test('each collection is fetched once per build, however many pages ask for it', async () => {
  const client = fakeClient({ projets: [projectEntry('Vannes', { photos: [photo('//img/a.jpg', 4, 3)] })] });
  let clientsCreated = 0;
  const store = createContentStore(() => { clientsCreated += 1; return client; }, { averageColor: async () => '#a7904a' });
  const [first, second] = await Promise.all([store.getProjects(), store.getProjects()]);
  await store.getProjects();
  assert.equal(first, second);
  assert.deepEqual(client.calls, ['projets']);
  assert.equal(first[0].color, '#a7904a');
  assert.equal(clientsCreated, 1);
});

test('projects get unique slugs in query order', async () => {
  const client = fakeClient({ projets: [projectEntry('Vannes'), projectEntry('Vannes')] });
  const projects = await createContentStore(() => client, { averageColor: async () => undefined }).getProjects();
  assert.equal(new Set(projects.map((project) => project.slug)).size, 2);
});

test('a failed query fails the build instead of returning an empty site', async () => {
  const store = createContentStore(() => ({ getEntries: async () => { throw new Error('Contentful down'); } }));
  await assert.rejects(store.getArticles(), /Contentful down/);
});

const contentfulError = (name) => Object.assign(new Error(JSON.stringify({ status: 400, details: { errors: [{ name }] } })), { name: 'InvalidQuery' });

test('blog posts are empty until the blogPost content type exists', async () => {
  const store = createContentStore(() => ({ getEntries: async () => { throw contentfulError('unknownContentType'); } }));
  assert.deepEqual(await store.getBlogPosts(), []);
});

test('blog posts carry the average colour of their cover, and none without a cover', async () => {
  const asset = { fields: { file: { url: '//images.ctfassets.net/s/a/h/cover.webp', details: {} } } };
  const items = [{ sys: {}, fields: { slug: 'a', cover: asset } }, { sys: {}, fields: { slug: 'b' } }];
  const store = createContentStore(() => ({ getEntries: async () => ({ items }) }), { averageColor: async () => '#a7904a' });
  const posts = await store.getBlogPosts();
  assert.deepEqual(posts.map(({ slug, color }) => [slug, color]), [['a', '#a7904a'], ['b', undefined]]);
});

test('any other blog query error still fails the build', async () => {
  const store = createContentStore(() => ({ getEntries: async () => { throw contentfulError('invalidField'); } }));
  await assert.rejects(store.getBlogPosts(), /invalidField/);
});

test('importing the store needs no credentials until a page queries it', () => {
  let created = false;
  createContentStore(() => { created = true; });
  assert.equal(created, false);
});

test('blogPostFromEntry renders the Markdown body and keeps the cover asset, as Yony writes them', () => {
  const post = blogPostFromEntry({
    sys: { updatedAt: '2026-12-09T10:00:00Z' },
    fields: {
      title: 'Choisir un bureau VRD',
      slug: 'choisir-un-bureau-vrd',
      metaTitle: 'Choisir un bureau VRD en 2026',
      metaDescription: 'Les critères.',
      publishedAt: '2026-12-05',
      cover: { fields: { title: 'Chantier', description: 'Un chantier VRD', file: { url: '//images.ctfassets.net/s/a/c.jpg', details: { image: { width: 1600, height: 900 } } } } },
      body: '## Pourquoi\n\nTexte **gras**.\n\n- un\n- deux',
      jsonLd: { '@graph': [] },
    },
  });
  assert.equal(post.body, '<h2>Pourquoi</h2>\n<p>Texte <strong>gras</strong>.</p>\n<ul>\n<li>un</li>\n<li>deux</li>\n</ul>\n');
  assert.deepEqual(post.cover, { url: '//images.ctfassets.net/s/a/c.jpg', ratio: 1.778, alt: 'Un chantier VRD' });
  assert.equal(post.updatedAt, '2026-12-09T10:00:00Z');
  assert.deepEqual(post.jsonLd, { '@graph': [] });
});
