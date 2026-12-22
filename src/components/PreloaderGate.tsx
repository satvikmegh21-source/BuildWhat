import { ReactNode, useEffect, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { loadValidatedProblems } from '../lib/problemRepository';
import { ProblemItem } from '../types/problem';

type LoadStatus = 'loading' | 'ready' | 'error';

interface PreloaderGateProps {
  children: (problems: ProblemItem[]) => ReactNode;
}

const WAVE_BOXES = [0, 1, 2, 3] as const;

export function PreloaderGate({ children }: PreloaderGateProps) {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [overlayVisible, setOverlayVisible] = useState<boolean>(true);
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMessage('');
    setOverlayVisible(true);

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
    };
  }, [attempt]);

  // Smoothly fade out and unmount the white overlay once the dataset is ready
  useEffect(() => {
    if (status !== 'ready') return;
    const timer = window.setTimeout(() => {
      setOverlayVisible(false);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [status]);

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
          aria-busy={status === 'loading'}
          className={`fixed inset-0 z-50 flex min-h-[100svh] flex-col items-center justify-center bg-[#FFFFFF] transition-opacity duration-300 ${
            status === 'ready' ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex items-center gap-2.5" aria-hidden="true">
            {WAVE_BOXES.map((index) => (
              <span
                key={index}
                className="wave-box h-4 w-4 rounded-[4px] bg-[#16A34A]"
                style={{
                  animationDelay: `${index * 110}ms`,
                  backgroundColor: index % 2 === 0 ? '#16A34A' : '#22C55E',
                }}
              />
            ))}
          </div>
          <span className="sr-only">Loading problem statements...</span>
        </div>
      )}
    </>
  );
}
