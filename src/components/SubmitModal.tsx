import { useRef } from 'react';
import { Database, GitPullRequest, ShieldCheck, X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToWaitlist: () => void;
}

export function SubmitModal({ isOpen, onClose, onJumpToWaitlist }: SubmitModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useFocusTrap(modalRef, isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={modalRef}
        className="relative z-10 w-full max-w-md rounded-[24px] border border-black/15 bg-white p-6 shadow-elevated"
      >
        <span aria-hidden="true" className="absolute -left-1 -top-1 h-2 w-2 bg-black" />
        <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 bg-black" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-[#c4f041] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-black">
              Version 2 Roadmap
            </span>
            <h2
              id="submit-modal-title"
              className="mt-3 text-xl font-semibold tracking-[-0.02em] text-black"
            >
              Community submissions are coming in V2
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/15 bg-white text-black hover:border-black"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-black/65">
          Version 1 runs purely in your browser with curated seed data and local persistence. V2
          will connect directly to a backend database and moderation queue:
        </p>

        <ul className="mt-4 divide-y divide-black/10 text-sm text-black/80">
          <li className="flex items-start gap-2.5 py-2.5">
            <GitPullRequest className="mt-0.5 h-4 w-4 shrink-0 text-black" aria-hidden="true" />
            <span>Submit sourced threads from Reddit, X, HN, G2, or App Store with direct links.</span>
          </li>
          <li className="flex items-start gap-2.5 py-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-black" aria-hidden="true" />
            <span>Synced accounts, cross-device bookmarks, and live community upvoting.</span>
          </li>
          <li className="flex items-start gap-2.5 py-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-black" aria-hidden="true" />
            <span>Duplicate detection and evidence verification before problems go live.</span>
          </li>
        </ul>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-full border border-black/20 bg-white px-4 text-sm font-medium text-black hover:border-black"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToWaitlist();
            }}
            className="h-9 rounded-full bg-black px-4 text-sm font-medium text-white hover:bg-black/85"
          >
            Join V2 Waitlist
          </button>
        </div>
      </div>
    </div>
  );
}
