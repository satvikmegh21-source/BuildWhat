import { ReactNode, useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { loadValidatedProblems } from '../lib/problemRepository';
import { ProblemItem } from '../types/problem';

type LoadStatus = 'loading' | 'ready' | 'error';

interface PreloaderGateProps {
  children: (problems: ProblemItem[]) => ReactNode;
}

const EXIT_DELAY_MS = 1450;
const DONE_DELAY_MS = 1850;

export function PreloaderGate({ children }: PreloaderGateProps) {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [exiting, setExiting] = useState<boolean>(false);
  const [overlayVisible, setOverlayVisible] = useState<boolean>(true);
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMessage('');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setOverlayVisible(false);
    } else {
      setExiting(false);
      setOverlayVisible(true);
    }

    const exitTimer = prefersReduced
      ? undefined
      : window.setTimeout(() => setExiting(true), EXIT_DELAY_MS);
    const doneTimer = prefersReduced
      ? undefined
      : window.setTimeout(() => setOverlayVisible(false), DONE_DELAY_MS);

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
        setOverlayVisible(false);
      });

    return () => {
      controller.abort();
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
      if (doneTimer !== undefined) window.clearTimeout(doneTimer);
    };
  }, [attempt]);

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex min-h-[100svh] flex-col items-center justify-center bg-[#f0f0f0] px-6 text-center text-black"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-black/15 bg-white text-black">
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
          aria-busy={status !== 'ready'}
          aria-label="Loading BuildWhat"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f0f0f0] transition-opacity duration-[400ms] ease-out ${
            exiting && status === 'ready' ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          style={{
            backgroundImage: 'radial-gradient(#dcdcdc 1px, rgb(220 220 220 / 0) 1px)',
            backgroundSize: '24px 24px',
            willChange: 'opacity',
          }}
        >
          {/* Centered expanding & fading logo */}
          <div className="relative flex flex-col items-center justify-center" aria-hidden="true">
            <div className="bw-preloader-mark flex items-center gap-1.5">
              <div className="h-9 w-9 rounded-full border-[2.5px] border-black bg-[#c4f041]" />
              <div className="h-9 w-9 rounded-full bg-black" />
            </div>

            {/* Crisp wordmark reveal */}
            <span className="bw-preloader-wordmark absolute top-[calc(100%+20px)] whitespace-nowrap text-2xl font-extrabold uppercase tracking-tight text-black sm:text-3xl">
              BUILDWHAT
            </span>
          </div>
          <span className="sr-only">Loading BuildWhat problem briefs...</span>
        </div>
      )}
    </>
  );
}
