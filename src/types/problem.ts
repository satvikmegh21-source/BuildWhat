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

export type EvidenceStatus = 'verified' | 'needs_verification' | 'illustrative';

export type WtpBasis = 'hypothesis' | 'research_backed';

export type EvidenceType =
  | 'thread'
  | 'review'
  | 'comment'
  | 'issue'
  | 'survey'
  | 'illustrative_example';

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
  severity: number; // 1–10 (BuildWhat estimated score)
  upvotes: number; // Genuine verified vote count (0 when no backend votes exist yet)
  targetAudience: string;
  willingnessToPay: string;
  wtp_basis?: WtpBasis; // Defaults strictly to 'hypothesis' unless cited
  wtp_citation_url?: string; // Verified https:// or http:// study/citation URL
  evidenceQuote?: string; // Only populated when verified with source_url + published_at
  evidenceSource?: string; // Neutral category reference (no fake ratings/likes)
  sourceUrl?: string; // Legacy alias for optional verified https:// or http:// source permalink
  // Structured evidence metadata (never fabricated; omit when unavailable)
  source_platform?: SourcePlatform;
  source_url?: string;
  source_title?: string;
  source_author?: string;
  published_at?: string; // ISO date string of original public statement
  verified_at?: string; // ISO date string when BuildWhat verified the source
  original_quote?: string;
  evidence_status?: EvidenceStatus;
  evidence_type?: EvidenceType;
  mvpIdea: string;
  createdAt: string; // ISO date string of internal brief creation (not source publication date)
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
