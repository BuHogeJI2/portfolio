const feed = 'https://github.com/BuHogeJI2/sybarite-feed';
const revision = '9fe0b3f14482013b0fa1223279e3742450060766';
const cookieFix = '20d7ad4939ee6c5b5bedc076cf91c69ab950ad1f';

export const sourceLabels = {
  cv: 'CV (PDF)',
  'podcast.repo': 'Podcast feed source',
  'podcast.listen': 'Listen',
  'podcast.retry': 'View retry check',
  'podcast.plan': 'Read the implementation plan',
  'podcast.fix': 'View the cookie validation fix',
  'podcast.tests': 'Read the cookie tests',
  'config.repo': 'ai-config source',
  'config.install': 'See how the installer works',
  workflow: 'Dmitry’s workflow',
};

export type SourceId = keyof typeof sourceLabels;
export type PublicUrl = `https://${string}` | `/${string}`;

export const sourceUrls = {
  cv: '/files/cv_demidovich_2026.pdf',
  'podcast.repo': feed,
  'podcast.listen': 'https://sibarit.org',
  'podcast.retry': `${feed}/blob/${revision}/sybarite_feed/run.py#L99-L115`,
  'podcast.plan': `${feed}/blob/${revision}/docs/plans/review-fixes.md`,
  'podcast.fix': `${feed}/commit/${cookieFix}`,
  'podcast.tests': `${feed}/blob/${cookieFix}/tests/test_cookies.py`,
  'config.repo': 'https://github.com/BuHogeJI2/ai-config',
  'config.install':
    'https://github.com/BuHogeJI2/ai-config/blob/f04e2aa92ed7678200eeaf93420c224f200f6009/README.md?plain=1#L67-L80',
} satisfies Partial<Record<SourceId, PublicUrl>>;

export interface SourceCatalog {
  readonly version: string;
  readonly labels: ReadonlyMap<string, string>;
  readonly urls: ReadonlyMap<string, PublicUrl>;
}

export function resolveSource(catalog: SourceCatalog, id: string) {
  const label = catalog.labels.get(id);
  if (!label?.trim()) return undefined;

  const href = catalog.urls.get(id);
  return href ? { id, label, href } : { id, label };
}
