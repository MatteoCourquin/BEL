import { formatSlug } from './slug.js';

export const SITE_URL = 'https://www.be-legavre.com';
export const SITE_NAME = "BEL – Bureau d'Études Legavre";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/ogimage.jpg`;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// Ties on date are broken by creation date so slug suffixes stay stable between requests.
export const PROJECT_ORDER = '-fields.date,sys.createdAt';

export const cleanTitle = (title) => title.replace(/\s+/g, ' ').trim();

// Titles differing only by spaces share a slug: suffix later ones (-2, -3…) so every entry keeps its own URL.
export const projectSlugs = (titles) => {
  const counts = new Map();
  return titles.map((title) => {
    const base = formatSlug(title);
    const count = (counts.get(base) ?? 0) + 1;
    counts.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  });
};

export const projectPath = (slug) => `/realisation/${slug}`;
export const expertisePath = (slug) => `/expertises/${slug}`;
// Must match the path template of the blog content type declared in Yony: /blog/{slug}.
export const blogPath = (slug) => `/blog/${slug}`;

// Contentful returns protocol-relative asset URLs ("//images.ctfassets.net/...").
export const absoluteAssetUrl = (url) => (url.startsWith('//') ? `https:${url}` : url);

// Escape "<" so a value containing "</script>" cannot close the JSON-LD script tag.
export const serializeJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

export const organizationGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'ProfessionalService'],
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      legalName: "Bureau d'Études Legavre",
      alternateName: ['BEL', "Bureau d'Études Legavre", 'BET Legavre'],
      description:
        "Bureau d'études VRD et maître d'œuvre voirie et réseaux divers près de Vannes, dans le Morbihan, depuis 1988.",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/favicon/apple-touch-icon.png`,
      image: DEFAULT_OG_IMAGE,
      foundingDate: '1988-07-04',
      telephone: '+33297475327',
      email: 'etudes@be-legavre.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: "7 rue Surcouf, ZA d'Atlantheix",
        postalCode: '56450',
        addressLocality: 'Theix-Noyalo',
        addressRegion: 'Bretagne',
        addressCountry: 'FR',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '08:00',
          closes: '18:00',
        },
      ],
      areaServed: [
        { '@type': 'AdministrativeArea', name: 'Morbihan' },
        { '@type': 'City', name: 'Vannes' },
      ],
      knowsAbout: [
        'Voirie et réseaux divers (VRD)',
        "Maîtrise d'œuvre VRD",
        'Aménagements urbains',
        "Aménagements autour de l'habitat",
        "Zones d'activités et centres techniques",
        "Aménagements paysagers autour d'équipements publics",
        'Programmes de voiries communales',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'fr-FR',
      publisher: { '@id': ORGANIZATION_ID },
    },
  ],
});

// Project titles follow "Commune - Project name"; the prefix is the project location.
export const projectCommune = (title) => {
  const [commune, ...rest] = title.split(' - ');
  return rest.length ? commune.trim() : undefined;
};

// One entry per commune, alphabetical, pointing to its most recent project (projects are sorted by date desc).
export const projectCommunes = (projects) => {
  const byCommune = new Map();
  projects.forEach((project) => {
    const commune = projectCommune(project.title);
    if (commune && !byCommune.has(commune)) byCommune.set(commune, { name: commune, slug: project.slug, count: 0 });
    if (commune) byCommune.get(commune).count += 1;
  });
  return [...byCommune.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
};

const MAX_DESCRIPTION_LENGTH = 155;

// Meta description: the project's own summary when it says more than its title, else a generic sentence.
export const projectDescription = (project) => {
  const summary = (project.shortdescription || '').replace(/\s+/g, ' ').trim();
  const text = summary.length > 40
    ? summary
    : `${project.title} (${project.tags}) : réalisation de BEL, bureau d'études VRD dans le Morbihan.`;
  return text.length > MAX_DESCRIPTION_LENGTH ? `${text.slice(0, MAX_DESCRIPTION_LENGTH - 1).trimEnd()}…` : text;
};

export const faqGraph = (faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
});

const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
});

export const projectGraph = (project) => {
  const path = projectPath(project.slug);
  const location = projectCommune(project.title);
  const work = {
    '@type': 'CreativeWork',
    '@id': `${SITE_URL}${path}#project`,
    name: project.title,
    url: `${SITE_URL}${path}`,
    dateCreated: project.date,
    image: project.photos.map(absoluteAssetUrl),
    creator: { '@id': ORGANIZATION_ID },
    inLanguage: 'fr-FR',
  };
  if (project.shortdescription) work.abstract = project.shortdescription;
  if (location) work.contentLocation = { '@type': 'Place', name: location };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb([
        { name: 'Accueil', path: '/' },
        { name: 'Réalisations', path: '/realisations' },
        { name: work.name, path },
      ]),
      work,
    ],
  };
};

export const projectListGraph = (projects) => ({
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumb([
      { name: 'Accueil', path: '/' },
      { name: 'Réalisations', path: '/realisations' },
    ]),
    {
      '@type': 'ItemList',
      name: 'Réalisations de BEL – Bureau d’Études Legavre',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${SITE_URL}${projectPath(project.slug)}`,
        name: project.title,
      })),
    },
  ],
});

// Matched by slug: the homepage writes apostrophes curly, Contentful straight.
export const expertiseForTag = (expertises, tag) =>
  expertises.find((expertise) => formatSlug(expertise.tag) === formatSlug(tag || ''));

export const expertiseGraph = (expertise, projects) => {
  const url = `${SITE_URL}${expertisePath(expertise.slug)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb([
        { name: 'Accueil', path: '/' },
        { name: expertise.name, path: expertisePath(expertise.slug) },
      ]),
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: expertise.title,
        description: expertise.description,
        url,
        serviceType: "Maîtrise d'œuvre VRD",
        provider: { '@id': ORGANIZATION_ID },
        areaServed: { '@type': 'AdministrativeArea', name: 'Morbihan' },
        subjectOf: projects.map((project) => ({ '@id': `${SITE_URL}${projectPath(project.slug)}#project` })),
      },
      { '@type': 'FAQPage', mainEntity: faqGraph(expertise.faq).mainEntity },
    ],
  };
};

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sitemapXml = (entries) => {
  const urls = entries
    .map(({ path, lastmod }) => {
      const lastmodTag = lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : '';
      return `  <url><loc>${escapeXml(`${SITE_URL}${path}`)}</loc>${lastmodTag}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

export const sitemapUrls = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

// IndexNow (Bing, Yandex…): the key file must be served at the site root to prove ownership.
export const indexNowPayload = (urls, key) => ({
  host: new URL(SITE_URL).host,
  key,
  keyLocation: `${SITE_URL}/${key}.txt`,
  urlList: urls,
});

// Every indexable page of the site, in sitemap order: fixed pages, trades, projects, then blog posts. The blog index
// joins once it lists an article (it is noindex while empty).
export const sitemapEntries = ({ expertises, projects, posts }) => [
  ...['/', '/realisations', '/equipe', '/presse', ...(posts.length ? ['/blog'] : []), '/contact', '/mentions-legales'].map((path) => ({ path })),
  ...expertises.map((expertise) => ({ path: expertisePath(expertise.slug) })),
  ...projects.map((project) => ({ path: projectPath(project.slug), lastmod: project.updatedAt })),
  ...posts.map((post) => ({ path: blogPath(post.slug), lastmod: post.updatedAt })),
];
