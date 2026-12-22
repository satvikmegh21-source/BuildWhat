import { SEED_PROBLEMS } from '../data/problems';
import { ProblemItem } from '../types/problem';
import { validateProblemDataset } from './validation';

const HYDRATION_MIN_DELAY_MS = 320;

export interface LoadProblemsResult {
  problems: ProblemItem[];
  rejectedCount: number;
  loadedAt: string;
  source: 'neon-api' | 'seed-fallback';
}

/**
 * Loads problem briefs from the server-side Neon API (/api/problems),
 * strictly validates every row with validateProblemDataset(), and falls back
 * gracefully to the sanitized V1 seed dataset when running pure static preview.
 * Never connects directly to Postgres from the browser.
 */
export async function loadValidatedProblems(signal?: AbortSignal): Promise<LoadProblemsResult> {
  const startedAt = Date.now();

  let rawProblems: unknown = null;
  let source: 'neon-api' | 'seed-fallback' = 'seed-fallback';

  try {
    const response = await fetch('/api/problems', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        const body: unknown = await response.json();
        if (
          typeof body === 'object' &&
          body !== null &&
          'problems' in body &&
          Array.isArray((body as { problems: unknown }).problems) &&
          (body as { problems: unknown[] }).problems.length > 0
        ) {
          rawProblems = (body as { problems: unknown[] }).problems;
          source = 'neon-api';
        }
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    // Static preview without /api/* falls back cleanly to local seed data
  }

  const elapsed = Date.now() - startedAt;
  if (elapsed < HYDRATION_MIN_DELAY_MS) {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(resolve, HYDRATION_MIN_DELAY_MS - elapsed);
      if (signal) {
        signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(timer);
            reject(new DOMException('Dataset load aborted', 'AbortError'));
          },
          { once: true }
        );
      }
    });
  }

  if (signal?.aborted) {
    throw new DOMException('Dataset load aborted', 'AbortError');
  }

  const { problems, rejectedCount } = validateProblemDataset(rawProblems ?? SEED_PROBLEMS);

  return {
    problems,
    rejectedCount,
    loadedAt: new Date().toISOString(),
    source,
  };
}
