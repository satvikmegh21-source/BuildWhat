import {
  DIFFICULTIES,
  Difficulty,
  MONETIZATIONS,
  Monetization,
  NICHES,
  Niche,
  ProblemItem,
  SOURCES,
  SourcePlatform,
} from '../types/problem';

const NICHE_SET = new Set<string>(NICHES);
const SOURCE_SET = new Set<string>(SOURCES);
const DIFFICULTY_SET = new Set<string>(DIFFICULTIES);
const MONETIZATION_SET = new Set<string>(MONETIZATIONS);

const ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,63}$/i;
const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

export const MAX_STORED_IDS = 500;
export const MAX_WAITLIST_EMAILS = 25;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed);
}

export function isValidProblemId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 254 && EMAIL_PATTERN.test(trimmed);
}

/**
 * Strict URL allowlist helper: permits only https: and http: schemes
 * (blocks javascript:, data:, vbscript:, file:, and protocol-relative bypasses).
 */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(raw: string | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!isSafeHttpUrl(trimmed)) return null;
  return trimmed;
}

/**
 * Runtime type guard validating a single ProblemItem against strict bounds
 * and enum allowlists to prevent malformed JSON or XSS payloads.
 */
export function isValidProblemItem(value: unknown): value is ProblemItem {
  if (!isRecord(value)) return false;

  if (!isValidProblemId(value.id)) return false;
  if (!isNonEmptyString(value.title, 200)) return false;
  if (!isNonEmptyString(value.summary, 400)) return false;
  if (!isNonEmptyString(value.fullDescription, 2000)) return false;
  if (!isNonEmptyString(value.whyItMatters, 1000)) return false;
  if (!isNonEmptyString(value.targetAudience, 500)) return false;
  if (!isNonEmptyString(value.willingnessToPay, 300)) return false;
  if (!isNonEmptyString(value.evidenceQuote, 1200)) return false;
  if (!isNonEmptyString(value.evidenceSource, 300)) return false;
  if (!isNonEmptyString(value.mvpIdea, 1200)) return false;

  if (typeof value.niche !== 'string' || !NICHE_SET.has(value.niche)) return false;
  if (typeof value.source !== 'string' || !SOURCE_SET.has(value.source)) return false;
  if (typeof value.difficulty !== 'string' || !DIFFICULTY_SET.has(value.difficulty)) return false;
  if (typeof value.monetization !== 'string' || !MONETIZATION_SET.has(value.monetization)) {
    return false;
  }

  if (
    typeof value.severity !== 'number' ||
    !Number.isInteger(value.severity) ||
    value.severity < 1 ||
    value.severity > 10
  ) {
    return false;
  }

  if (
    typeof value.upvotes !== 'number' ||
    !Number.isInteger(value.upvotes) ||
    value.upvotes < 0 ||
    value.upvotes > 10_000_000
  ) {
    return false;
  }

  if (!isValidIsoDate(value.createdAt)) return false;

  if (value.sourceUrl !== undefined) {
    if (typeof value.sourceUrl !== 'string' || !isSafeHttpUrl(value.sourceUrl)) {
      return false;
    }
  }

  return true;
}

export interface ValidationResult {
  problems: ProblemItem[];
  rejectedCount: number;
}

/**
 * Validates an entire dataset payload, deduplicates by ID, and returns
 * only schema-compliant entries.
 */
export function validateProblemDataset(payload: unknown): ValidationResult {
  if (!Array.isArray(payload)) {
    throw new Error('Dataset payload must be an array of problem items.');
  }

  const seenIds = new Set<string>();
  const problems: ProblemItem[] = [];
  let rejectedCount = 0;

  for (const entry of payload) {
    if (!isValidProblemItem(entry) || seenIds.has(entry.id)) {
      rejectedCount += 1;
      continue;
    }
    seenIds.add(entry.id);
    problems.push({
      id: entry.id,
      title: entry.title.trim(),
      summary: entry.summary.trim(),
      fullDescription: entry.fullDescription.trim(),
      whyItMatters: entry.whyItMatters.trim(),
      niche: entry.niche as Niche,
      source: entry.source as SourcePlatform,
      difficulty: entry.difficulty as Difficulty,
      monetization: entry.monetization as Monetization,
      severity: entry.severity,
      upvotes: entry.upvotes,
      targetAudience: entry.targetAudience.trim(),
      willingnessToPay: entry.willingnessToPay.trim(),
      evidenceQuote: entry.evidenceQuote.trim(),
      evidenceSource: entry.evidenceSource.trim(),
      sourceUrl: sanitizeExternalUrl(entry.sourceUrl) ?? undefined,
      mvpIdea: entry.mvpIdea.trim(),
      createdAt: entry.createdAt,
    });
  }

  if (problems.length === 0) {
    throw new Error('No valid problem statements remained after schema validation.');
  }

  return { problems, rejectedCount };
}

/**
 * Escapes characters that can break out of an inline <script type="application/ld+json"> block.
 */
export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
