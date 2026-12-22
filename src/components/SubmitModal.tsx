import { useEffect, useRef } from 'react';
import { Database, GitPullRequest, ShieldCheck, X } from 'lucide-react';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToWaitlist: () => void;
}

export function SubmitModal({ isOpen, onClose, onJumpToWaitlist }: SubmitModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#27272A] bg-[#111114] p-6 shadow-drawer">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full border border-[#6366F1]/40 bg-[#6366F1]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#C7D2FE]">
              Version 2 Roadmap
            </span>
            <h2
              id="submit-modal-title"
              className="mt-3 text-lg font-semibold text-[#FAFAFA]"
            >
              Community submissions are coming in V2
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
          Version 1 runs purely in your browser with curated seed data and local persistence. V2
          will connect directly to a backend database and moderation queue:
        </p>

        <ul className="mt-4 space-y-3 text-sm text-[#D4D4D8]">
          <li className="flex items-start gap-2.5">
            <GitPullRequest className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" aria-hidden="true" />
            <span>Submit sourced threads from Reddit, X, HN, G2, or App Store with direct links.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
            <span>Synced accounts, cross-device bookmarks, and live community upvoting.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
            <span>Duplicate detection and evidence verification before problems go live.</span>
          </li>
        </ul>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-[#27272A] bg-[#09090B] px-3.5 text-sm text-[#D4D4D8] hover:text-[#FAFAFA]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToWaitlist();
            }}
            className="h-9 rounded-lg bg-[#6366F1] px-4 text-sm font-medium text-[#FAFAFA] hover:bg-[#5254E8]"
          >
            Join V2 Waitlist
          </button>
        </div>
      </div>
    </div>
  );
}
