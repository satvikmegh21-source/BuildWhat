import { FormEvent, useRef, useState } from 'react';
import { ArrowUpRight, Check, Mail } from 'lucide-react';
import { storage } from '../lib/storage';

const MIN_SUBMIT_DELAY_MS = 1200;
const COOLDOWN_MS = 5000;

export function WaitlistBanner() {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'error' | 'cooldown' | 'subscribed' | 'duplicate'
  >('idle');

  const mountedAtRef = useRef<number>(Date.now());
  const lastSubmitAtRef = useRef<number>(0);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    // 1. Honeypot check: silently ignore automated bot fills
    if (honeypot.trim().length > 0) {
      setStatus('subscribed');
      setEmail('');
      return;
    }

    // 2. Minimum elapsed time check: reject instant scripted submissions
    const now = Date.now();
    if (now - mountedAtRef.current < MIN_SUBMIT_DELAY_MS) {
      setStatus('cooldown');
      return;
    }

    // 3. Submit cooldown rate limit
    if (lastSubmitAtRef.current > 0 && now - lastSubmitAtRef.current < COOLDOWN_MS) {
      setStatus('cooldown');
      return;
    }

    const trimmed = email.trim();
    const emailPattern = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

    if (!emailPattern.test(trimmed)) {
      setStatus('error');
      return;
    }

    lastSubmitAtRef.current = now;
    setStatus('submitting');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, website: honeypot }),
      });

      if (response.ok) {
        const data = (await response.json()) as { ok?: boolean; alreadySubscribed?: boolean };
        storage.addWaitlistEmail(trimmed);
        setStatus(data.alreadySubscribed ? 'duplicate' : 'subscribed');
        setEmail('');
        return;
      }

      if (response.status === 400) {
        setStatus('error');
        return;
      }
    } catch {
      // Static local preview fallback when /api/waitlist is not running
    }

    const result = storage.addWaitlistEmail(trimmed);
    if (result.invalid) {
      setStatus('error');
      return;
    }
    setStatus(result.alreadySubscribed ? 'duplicate' : 'subscribed');
    setEmail('');
  };

  const perks = [
    'Top 5 curated problem briefs every Monday',
    'Direct source threads once V2 ingestion launches',
    'Suggested MVP scope & estimated buyer notes',
    'Early access to V2 accounts & submissions',
  ];

  return (
    <section
      id="waitlist"
      aria-labelledby="waitlist-heading"
      className="graph-paper border-t border-black/15 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="font-hand text-2xl font-medium text-[#314731]">Weekly digest</p>
          <h2
            id="waitlist-heading"
            className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-5xl"
          >
            One email. Five curated briefs.
          </h2>
        </div>

        {/* Loopsii Pricing-style 2-column joined card (Acid lime left + White right) */}
        <div className="overflow-hidden rounded-[24px] border border-black/15 bg-white shadow-elevated">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="flex flex-col justify-between bg-[#c4f041] p-7 sm:p-9">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-black/75">
                  V2 Early Access
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-6xl font-semibold leading-none tracking-[-0.04em] text-black sm:text-7xl">
                    $0
                  </span>
                  <span className="font-hand text-3xl text-[#314731]">/forever</span>
                </div>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-black/85">
                Stop spending weeks guessing what to build. Get a tight shortlist saved for V2
                early access with zero fluff.
              </p>
            </div>

            <div className="flex flex-col justify-between bg-white p-7 sm:p-9">
              <div>
                <h3 className="text-sm font-semibold text-black">What’s included</h3>
                <ul className="mt-4 divide-y divide-black/10 text-sm text-black/80">
                  {perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-3 py-2.5">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-black" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6">
                {/* Hidden honeypot field to trap spam bots */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
                >
                  <label htmlFor="waitlist-website">Website</label>
                  <input
                    id="waitlist-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <label htmlFor="waitlist-email" className="sr-only">
                      Email address for weekly problem digest
                    </label>
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/65"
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
                      className="h-11 w-full rounded-full border border-black/25 bg-[#f7f7f7] pl-10 pr-4 text-sm text-black placeholder:text-black/60 focus:border-black focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-60"
                  >
                    <span>{status === 'submitting' ? 'Saving...' : 'Join Digest'}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {status === 'error' && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
                    Please enter a valid email address.
                  </p>
                )}
                {status === 'cooldown' && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-black/75">
                    Please wait a moment before submitting again.
                  </p>
                )}
                {status === 'subscribed' && (
                  <p
                    role="status"
                    className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#314731]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Saved locally in your browser (V1 demo — not sent to a server yet).</span>
                  </p>
                )}
                {status === 'duplicate' && (
                  <p role="status" className="mt-2.5 text-xs font-medium text-black/70">
                    That email is already saved on your local waitlist.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
