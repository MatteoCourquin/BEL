export const BLOG_CONTENT_TYPE = 'blogPost';

// Thin client over the Contentful Management API: four calls do not justify the SDK.
export const createContentfulManagement = ({ spaceId, token, fetch = globalThis.fetch }) => {
  const base = `https://api.contentful.com/spaces/${spaceId}/environments/master`;

  const request = async (path, { method = 'GET', headers = {}, body, missingIsNull = false } = {}) => {
    const response = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/vnd.contentful.management.v1+json', ...headers },
      body: body && JSON.stringify(body),
    });
    if (response.status === 404 && missingIsNull) return null;
    if (!response.ok) {
      throw new Error(`Contentful ${method} ${path} answered ${response.status}: ${await response.text()}`);
    }
    return response.status === 204 ? null : response.json();
  };

  const unpublish = async (id) => {
    const entry = await request(`/entries/${id}`, { missingIsNull: true });
    if (entry?.sys.publishedVersion) await request(`/entries/${id}/published`, { method: 'DELETE' });
    return entry;
  };

  return {
    defaultLocale: async () => (await request('/locales')).items.find((locale) => locale.default).code,

    upsertAndPublish: async (id, fields) => {
      const existing = await request(`/entries/${id}`, { missingIsNull: true });
      const headers = existing ? { 'X-Contentful-Version': existing.sys.version } : { 'X-Contentful-Content-Type': BLOG_CONTENT_TYPE };
      const saved = await request(`/entries/${id}`, { method: 'PUT', headers, body: { fields } });
      await request(`/entries/${id}/published`, { method: 'PUT', headers: { 'X-Contentful-Version': saved.sys.version } });
    },

    unpublish,

    remove: async (id) => {
      if (await unpublish(id)) await request(`/entries/${id}`, { method: 'DELETE' });
    },
  };
};
