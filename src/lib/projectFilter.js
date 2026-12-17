import { currentTabSlug } from './legacyProjectSlugs.js';

// The tab a `?tab=` query opens, old slugs included; no or unknown tab shows every project.
export const activeTab = (query, tabs) => {
  const tab = currentTabSlug(new URLSearchParams(query).get('tab') || '');
  return tabs.includes(tab) ? tab : 'tous';
};

// For each project row (its tag and year), whether it shows and whether it opens a new year group.
export const filterRows = (rows, tab) => {
  let previousYear;
  return rows.map(({ tag, year }) => {
    const visible = tab === 'tous' || tag === tab;
    const firstOfYear = visible && year !== previousYear;
    if (visible) previousYear = year;
    return { visible, firstOfYear };
  });
};
