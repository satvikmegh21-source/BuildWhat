import { ProblemItem } from '../types/problem';

export const SITE_CONFIG = {
  name: 'BuildWhat',
  origin: 'https://buildwhat-nine.vercel.app',
  defaultTitle: 'BuildWhat — Curated Problem Discovery for Builders',
  defaultDescription:
    'Discover 24 curated startup and micro-SaaS problem briefs across 8 niches to explore what to build next.',
  ogImage: 'https://buildwhat-nine.vercel.app/og-preview.png',
  ogImageWidth: '1200',
  ogImageHeight: '630',
  twitterCard: 'summary_large_image',
  lastModified: '2026-12-22',
} as const;

export type AppRoute = '/' | '/policy-methodology' | '/admin';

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
  if (route === '/admin') {
    const canonicalUrl = `${SITE_CONFIG.origin}/admin`;
    return {
      title: 'Admin — BuildWhat',
      description: 'Internal BuildWhat problem and evidence source management dashboard.',
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Admin — BuildWhat',
        url: canonicalUrl,
      },
    };
  }

  if (route === '/policy-methodology') {
    const canonicalUrl = `${SITE_CONFIG.origin}/policy-methodology`;
    return {
      title: 'Policy & Methodology — BuildWhat',
      description:
        'How BuildWhat curates, scores, and maintains problem briefs, plus localStorage privacy disclosures and takedown policies.',
      canonicalUrl,
      robots: 'index, follow',
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Policy & Methodology — BuildWhat',
        url: canonicalUrl,
        dateModified: SITE_CONFIG.lastModified,
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.origin,
        },
        description:
          'Data sourcing notes, scoring rubric, privacy disclosures, and takedown procedures for BuildWhat.',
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
