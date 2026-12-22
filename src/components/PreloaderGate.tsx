import { ReactNode, useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { loadValidatedProblems } from '../lib/problemRepository';
import { ProblemItem } from '../types/problem';

type LoadStatus = 'loading' | 'ready' | 'error';

interface PreloaderGateProps {
  children: (problems: ProblemItem[]) => ReactNode;
}

const MIN_INTRO_MS = 1150;
const FADE_OUT_MS = 380;

export function PreloaderGate({ children }: PreloaderGateProps) {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [introDone, setIntroDone] = useState<boolean>(false);
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [overlayVisible, setOverlayVisible] = useState<boolean>(true);
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMessage('');
    setOverlayVisible(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIntroDone(prefersReduced);

    const introTimer = prefersReduced
      ? undefined
      : window.setTimeout(() => {
          setIntroDone(true);
        }, MIN_INTRO_MS);

    loadValidatedProblems(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setProblems(result.problems);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : 'Unable to load problem statements.';
        setErrorMessage(message);
        setStatus('error');
      });

    return () => {
      controller.abort();
      if (introTimer !== undefined) {
        window.clearTimeout(introTimer);
      }
    };
  }, [attempt]);

  const canReveal = status === 'ready' && introDone;

  // Smoothly fade out and unmount the white overlay once data is ready and intro finishes
  useEffect(() => {
    if (!canReveal) return;
    const timer = window.setTimeout(() => {
      setOverlayVisible(false);
    }, FADE_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [canReveal]);

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex min-h-[100svh] flex-col items-center justify-center bg-[#FFFFFF] px-6 text-center text-black"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-black/15 bg-[#f0f0f0] text-black">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-black">
          Could not load problem dataset
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-black/70">
          {errorMessage || 'An unexpected validation error prevented the catalog from loading.'}
        </p>
        <button
          type="button"
          onClick={() => setAttempt((prev) => prev + 1)}
          className="mt-6 inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-black/85"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Retry loading</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {status === 'ready' && problems.length > 0 && children(problems)}

      {overlayVisible && (
        <div
          role="status"
          aria-live="polite"
          aria-busy={!canReveal}
          className={`fixed inset-0 z-50 flex min-h-[100svh] flex-col items-center justify-center bg-[#FFFFFF] transition-opacity duration-[380ms] ease-out ${
            canReveal ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-center justify-center gap-4" aria-hidden="true">
            <svg
              className="bw-preloader-mark h-16 w-16 sm:h-20 sm:w-20"
              viewBox="0 0 32 32"
              width="64"
              height="64"
              fill="none"
            >
              <circle cx="10" cy="16" r="6" fill="#c4f041" stroke="#000000" strokeWidth="2" />
              <circle cx="21" cy="16" r="6" fill="#000000" />
            </svg>

            <span className="bw-preloader-wordmark text-xl font-bold uppercase text-black sm:text-2xl">
              BUILDWHAT
            </span>
          </div>
          <span className="sr-only">Loading BuildWhat problem briefs...</span>
        </div>
      )}
    </>
  );
}
