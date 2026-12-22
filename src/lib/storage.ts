import {
  isValidEmail,
  isValidProblemId,
  MAX_STORED_IDS,
  MAX_WAITLIST_EMAILS,
} from './validation';

const STORAGE_KEYS = {
  SAVED_IDS: 'painpoint:v1:saved_ids',
  UPVOTED_IDS: 'painpoint:v1:upvoted_ids',
  WAITLIST_EMAILS: 'painpoint:v1:waitlist_emails',
} as const;

function readBoundedStringArray(
  key: string,
  maxItems: number,
  predicate: (value: unknown) => value is string
): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw || raw.length > 64_000) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const safe: string[] = [];
    for (const entry of parsed) {
      if (safe.length >= maxItems) break;
      if (predicate(entry) && !seen.has(entry)) {
        seen.add(entry);
        safe.push(entry);
      }
    }
    return safe;
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[], maxItems: number): void {
  if (typeof window === 'undefined') return;
  try {
    const bounded = Array.from(new Set(values)).slice(0, maxItems);
    window.localStorage.setItem(key, JSON.stringify(bounded));
  } catch {
    // Ignore storage quota or restricted-context errors gracefully
  }
}

export const storage = {
  getSavedIds(allowedIds?: Set<string>): string[] {
    const raw = readBoundedStringArray(STORAGE_KEYS.SAVED_IDS, MAX_STORED_IDS, isValidProblemId);
    if (!allowedIds) return raw;
    return raw.filter((id) => allowedIds.has(id));
  },
  setSavedIds(ids: string[]): void {
    const sanitized = ids.filter(isValidProblemId);
    writeStringArray(STORAGE_KEYS.SAVED_IDS, sanitized, MAX_STORED_IDS);
  },
  getUpvotedIds(allowedIds?: Set<string>): string[] {
    const raw = readBoundedStringArray(STORAGE_KEYS.UPVOTED_IDS, MAX_STORED_IDS, isValidProblemId);
    if (!allowedIds) return raw;
    return raw.filter((id) => allowedIds.has(id));
  },
  setUpvotedIds(ids: string[]): void {
    const sanitized = ids.filter(isValidProblemId);
    writeStringArray(STORAGE_KEYS.UPVOTED_IDS, sanitized, MAX_STORED_IDS);
  },
  getWaitlistEmails(): string[] {
    return readBoundedStringArray(STORAGE_KEYS.WAITLIST_EMAILS, MAX_WAITLIST_EMAILS, isValidEmail);
  },
  addWaitlistEmail(email: string): { alreadySubscribed: boolean; invalid?: boolean } {
    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized)) {
      return { alreadySubscribed: false, invalid: true };
    }
    const existing = readBoundedStringArray(
      STORAGE_KEYS.WAITLIST_EMAILS,
      MAX_WAITLIST_EMAILS,
      isValidEmail
    );
    if (existing.includes(normalized)) {
      return { alreadySubscribed: true };
    }
    writeStringArray(STORAGE_KEYS.WAITLIST_EMAILS, [...existing, normalized], MAX_WAITLIST_EMAILS);
    return { alreadySubscribed: false };
  },
  clearAll(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(STORAGE_KEYS.SAVED_IDS);
      window.localStorage.removeItem(STORAGE_KEYS.UPVOTED_IDS);
      window.localStorage.removeItem(STORAGE_KEYS.WAITLIST_EMAILS);
    } catch {
      // Ignore restricted-context errors
    }
  },
};
