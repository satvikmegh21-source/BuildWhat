export type Niche =
  | 'SaaS & DevTools'
  | 'AI & Automation'
  | 'E-Commerce'
  | 'Creator Economy'
  | 'Health & Wellness'
  | 'FinTech'
  | 'Education'
  | 'Remote Work';

export type SourcePlatform =
  | 'Reddit'
  | 'X (Twitter)'
  | 'Hacker News'
  | 'G2 Reviews'
  | 'App Store Reviews';

export type Difficulty = 'Weekend Project' | '1–2 Weeks' | '1+ Month';

export type Monetization =
  | 'High (B2B/SaaS)'
  | 'Medium (Micro-SaaS)'
  | 'Low (Free/Ad-supported)';

export type SeverityBucket =
  | 'Critical (8–10)'
  | 'Moderate (5–7)'
  | 'Minor (1–4)';

export type SortOption =
  | 'most-severe'
  | 'highest-monetization'
  | 'easiest-to-build'
  | 'most-upvoted';

export interface ProblemItem {
  id: string;
  title: string;
  summary: string;
  fullDescription: string;
  whyItMatters: string;
  niche: Niche;
  source: SourcePlatform;
  difficulty: Difficulty;
  monetization: Monetization;
  severity: number; // 1–10
  upvotes: number;
  targetAudience: string;
  willingnessToPay: string;
  evidenceQuote: string;
  evidenceSource: string;
  sourceUrl?: string; // Optional verified https:// or http:// source permalink
  mvpIdea: string;
  createdAt: string; // ISO date string
}

export interface FilterState {
  search: string;
  niches: Niche[];
  sources: SourcePlatform[];
  difficulties: Difficulty[];
  monetizations: Monetization[];
  severities: SeverityBucket[];
  savedOnly: boolean;
}

export const NICHES: Niche[] = [
  'SaaS & DevTools',
  'AI & Automation',
  'E-Commerce',
  'Creator Economy',
  'Health & Wellness',
  'FinTech',
  'Education',
  'Remote Work',
];

export const SOURCES: SourcePlatform[] = [
  'Reddit',
  'X (Twitter)',
  'Hacker News',
  'G2 Reviews',
  'App Store Reviews',
];

export const DIFFICULTIES: Difficulty[] = [
  'Weekend Project',
  '1–2 Weeks',
  '1+ Month',
];

export const MONETIZATIONS: Monetization[] = [
  'High (B2B/SaaS)',
  'Medium (Micro-SaaS)',
  'Low (Free/Ad-supported)',
];

export const SEVERITY_BUCKETS: SeverityBucket[] = [
  'Critical (8–10)',
  'Moderate (5–7)',
  'Minor (1–4)',
];

export const INITIAL_FILTER_STATE: FilterState = {
  search: '',
  niches: [],
  sources: [],
  difficulties: [],
  monetizations: [],
  severities: [],
  savedOnly: false,
};
