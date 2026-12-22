import { FormEvent, useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { storage } from '../lib/storage';

export function WaitlistBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed' | 'duplicate'>('idle');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmed)) {
      setStatus('error');
      return;
    }

    const result = storage.addWaitlistEmail(trimmed);
    setStatus(result.alreadySubscribed ? 'duplicate' : 'subscribed');
    setEmail('');
  };

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className="border-t border-[#27272A] bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#27272A] bg-[#111114] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2
              id="waitlist-heading"
              className="text-lg font-semibold tracking-[-0.015em] text-[#FAFAFA] sm:text-xl"
            >
              Weekly digest of the top 5 validated problems in your niche.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Join the V2 early-access list to get live scraper digests, community submissions, and
              fresh market signals every Monday morning.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="w-full max-w-md shrink-0"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="waitlist-email" className="sr-only">
                  Email address for weekly problem digest
                </label>
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                  aria-hidden="true"
                />
                <input
                  id="waitlist-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="you@domain.com"
                  className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[#71717A] focus:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#6366F1] px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#5254E8]"
              >
                Join Waitlist
              </button>
            </div>

            {status === 'error' && (
              <p role="alert" className="mt-2 text-xs text-rose-400">
                Please enter a valid email address.
              </p>
            )}
            {status === 'subscribed' && (
              <p role="status" className="mt-2 flex items-center gap-1.5 text-xs text-[#6EE7B7]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved locally for V2 early access. Thanks for joining!</span>
              </p>
            )}
            {status === 'duplicate' && (
              <p role="status" className="mt-2 text-xs text-[#C7D2FE]">
                That email is already saved on your V2 waitlist.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
