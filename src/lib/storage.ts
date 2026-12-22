const STORAGE_KEYS = {
  SAVED_IDS: 'painpoint:v1:saved_ids',
  UPVOTED_IDS: 'painpoint:v1:upvoted_ids',
  WAITLIST_EMAILS: 'painpoint:v1:waitlist_emails',
} as const;

function readStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export const storage = {
  getSavedIds(): string[] {
    return readStringArray(STORAGE_KEYS.SAVED_IDS);
  },
  setSavedIds(ids: string[]): void {
    writeStringArray(STORAGE_KEYS.SAVED_IDS, ids);
  },
  getUpvotedIds(): string[] {
    return readStringArray(STORAGE_KEYS.UPVOTED_IDS);
  },
  setUpvotedIds(ids: string[]): void {
    writeStringArray(STORAGE_KEYS.UPVOTED_IDS, ids);
  },
  getWaitlistEmails(): string[] {
    return readStringArray(STORAGE_KEYS.WAITLIST_EMAILS);
  },
  addWaitlistEmail(email: string): { alreadySubscribed: boolean } {
    const normalized = email.trim().toLowerCase();
    const existing = readStringArray(STORAGE_KEYS.WAITLIST_EMAILS);
    if (existing.includes(normalized)) {
      return { alreadySubscribed: true };
    }
    writeStringArray(STORAGE_KEYS.WAITLIST_EMAILS, [...existing, normalized]);
    return { alreadySubscribed: false };
  },
};
