import { useCallback, useState } from 'react';
import { storage } from '../lib/storage';

export function usePersistentInteractions() {
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(storage.getSavedIds()));
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(() => new Set(storage.getUpvotedIds()));

  const toggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      storage.setSavedIds(Array.from(next));
      return next;
    });
  }, []);

  const toggleUpvote = useCallback((id: string) => {
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      storage.setUpvotedIds(Array.from(next));
      return next;
    });
  }, []);

  return { savedIds, upvotedIds, toggleSave, toggleUpvote };
}
