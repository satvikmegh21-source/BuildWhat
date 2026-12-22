import { ProblemItem } from '../types/problem';

export const SITE_CONFIG = {
  name: 'PainPoint',
  origin: 'https://painpoint.app',
  defaultTitle: 'PainPoint — Curated Problem Discovery for Builders',
  defaultDescription:
    'Discover 24 validated startup and micro-SaaS pain points across 8 niches, sourced from Reddit, X, Hacker News, G2, and the App Store.',
  ogImage: 'https://painpoint.app/og-preview.svg',
  twitterCard: 'summary_large_image',
  lastModified: '2026-12-22',
} as const;

export type AppRoute = '/' | '/policy-methodology';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  jsonLd: Record<string, unknown>;
}

export function buildSeoMeta(
  route: AppRoute,
  problems: ProblemItem[],
  hasActiveFilters: boolean
): RouteSeoMeta {
  if (route === '/policy-methodology') {
    const canonicalUrl = `${SITE_CONFIG.origin}/policy-methodology`;
    return {
      title: 'Policy & Methodology — PainPoint',
      description:
        'How PainPoint sources, validates, scores, and maintains curated builder problems, plus localStorage privacy disclosures and takedown policies.',
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Policy & Methodology — PainPoint',
        url: canonicalUrl,
        dateModified: SITE_CONFIG.lastModified,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.origin,
        },
        description:
          'Data sourcing, verification rubric, scoring methodology, privacy disclosures, and takedown procedures for PainPoint.',
      },
    };
  }

  const canonicalUrl = `${SITE_CONFIG.origin}/`;
  return {
    title: SITE_CONFIG.defaultTitle,
    description: SITE_CONFIG.defaultDescription,
    canonicalUrl,
    // Prevent thin/duplicate indexing of filtered or search views
    robots: hasActiveFilters ? 'noindex, follow' : 'index, follow',
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: SITE_CONFIG.name,
          url: canonicalUrl,
          description: SITE_CONFIG.defaultDescription,
        },
        {
          '@type': 'CollectionPage',
          name: SITE_CONFIG.defaultTitle,
          url: canonicalUrl,
          dateModified: SITE_CONFIG.lastModified,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: problems.length,
            itemListElement: problems.map((problem, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: problem.title,
              description: problem.summary,
              url: `${canonicalUrl}#${encodeURIComponent(problem.id)}`,
            })),
          },
        },
      ],
    },
  };
}
