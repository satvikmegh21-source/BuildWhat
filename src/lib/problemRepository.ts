import { SEED_PROBLEMS } from '../data/problems';
import { ProblemItem } from '../types/problem';
import { validateProblemDataset } from './validation';

const HYDRATION_MIN_DELAY_MS = 520;

export interface LoadProblemsResult {
  problems: ProblemItem[];
  rejectedCount: number;
  loadedAt: string;
}

/**
 * V1 data repository loader.
 * Simulates an async hydration boundary so the white wave preloader cleanly gates
 * rendering until the problem dataset is parsed and strictly schema-validated.
 * Swap the body with a verified fetch('/api/problems') in V2 without changing consumers.
 */
export async function loadValidatedProblems(signal?: AbortSignal): Promise<LoadProblemsResult> {
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, HYDRATION_MIN_DELAY_MS);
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

  if (signal?.aborted) {
    throw new DOMException('Dataset load aborted', 'AbortError');
  }

  // Validate against strict runtime schema guard before allowing the UI to mount
  const { problems, rejectedCount } = validateProblemDataset(SEED_PROBLEMS);

  return {
    problems,
    rejectedCount,
    loadedAt: new Date().toISOString(),
  };
}
