import { sanitizeExternalUrl } from '../lib/validation';
import { EvidenceStatus, EvidenceType, ProblemItem, SourcePlatform } from '../types/problem';

export interface ResolvedEvidence {
  status: EvidenceStatus;
  type: EvidenceType;
  platform: SourcePlatform;
  url: string | null;
  title: string | null;
  author: string | null;
  publishedAt: string | null;
  verifiedAt: string | null;
  originalQuote: string | null;
}

function isValidIso(raw: string | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  return Number.isFinite(Date.parse(raw));
}

export function formatSourceDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Enforces strict authenticity invariants before rendering:
 * - A problem can ONLY resolve as 'verified' when it explicitly declares
 *   evidence_status === 'verified', has a valid https:/http: source_url,
 *   a valid published_at date, and a non-empty original_quote.
 * - Incomplete records with a safe URL downgrade to 'needs_verification'.
 * - Everything else safely resolves to 'illustrative'.
 */
export function resolveEvidence(problem: ProblemItem): ResolvedEvidence {
  const platform = problem.source_platform ?? problem.source;
  const safeUrl = sanitizeExternalUrl(problem.source_url ?? problem.sourceUrl);
  const title = problem.source_title?.trim() || null;
  const author = problem.source_author?.trim() || null;
  const publishedAt = isValidIso(problem.published_at) ? problem.published_at : null;
  const verifiedAt = isValidIso(problem.verified_at) ? problem.verified_at : null;
  const originalQuote = problem.original_quote?.trim() || null;

  const canBeVerified =
    problem.evidence_status === 'verified' &&
    Boolean(safeUrl) &&
    Boolean(publishedAt) &&
    Boolean(originalQuote);

  if (canBeVerified) {
    return {
      status: 'verified',
      type: problem.evidence_type ?? 'comment',
      platform,
      url: safeUrl,
      title,
      author,
      publishedAt,
      verifiedAt,
      originalQuote,
    };
  }

  if (problem.evidence_status === 'needs_verification' || (safeUrl && problem.evidence_status !== 'illustrative')) {
    return {
      status: 'needs_verification',
      type: problem.evidence_type ?? 'comment',
      platform,
      url: safeUrl,
      title,
      author,
      publishedAt,
      verifiedAt: null,
      originalQuote,
    };
  }

  return {
    status: 'illustrative',
    type: 'illustrative_example',
    platform,
    url: null,
    title: null,
    author: null,
    publishedAt: null,
    verifiedAt: null,
    originalQuote: null,
  };
}
