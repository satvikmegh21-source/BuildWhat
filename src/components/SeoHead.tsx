import { useEffect } from 'react';
import { AppRoute, buildSeoMeta, SITE_CONFIG } from '../lib/seo';
import { safeJsonLdStringify } from '../lib/validation';
import { ProblemItem } from '../types/problem';

interface SeoHeadProps {
  route: AppRoute;
  problems: ProblemItem[];
  hasActiveFilters: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({ route, problems, hasActiveFilters }: SeoHeadProps) {
  useEffect(() => {
    const meta = buildSeoMeta(route, problems, hasActiveFilters);

    document.title = meta.title;
    upsertCanonical(meta.canonicalUrl);
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);

    upsertMeta('property', 'og:type', meta.ogType);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', meta.canonicalUrl);
    upsertMeta('property', 'og:image', SITE_CONFIG.ogImage);
    upsertMeta('property', 'og:image:width', SITE_CONFIG.ogImageWidth);
    upsertMeta('property', 'og:image:height', SITE_CONFIG.ogImageHeight);

    upsertMeta('name', 'twitter:card', SITE_CONFIG.twitterCard);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', SITE_CONFIG.ogImage);

    // Safe DOM script injection with escaped JSON-LD (never dangerouslySetInnerHTML)
    const scriptId = 'buildwhat-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = safeJsonLdStringify(meta.jsonLd);
  }, [route, problems, hasActiveFilters]);

  return null;
}
