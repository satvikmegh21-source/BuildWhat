import { useCallback, useMemo, useState } from 'react';
import { storage } from '../lib/storage';
import { isValidProblemId } from '../lib/validation';
import { ProblemItem } from '../types/problem';

export function usePersistentInteractions(problems: ProblemItem[]) {
  const allowedIds = useMemo(() => new Set(problems.map((p) => p.id)), [problems]);

  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(storage.getSavedIds(allowedIds))
  );
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(
    () => new Set(storage.getUpvotedIds(allowedIds))
  );

  const toggleSave = useCallback(
    (id: string) => {
      if (!isValidProblemId(id) || !allowedIds.has(id)) return;
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        storage.setSavedIds(Array.from(next));
        return next;
      });
    },
    [allowedIds]
  );

  const toggleUpvote = useCallback(
    (id: string) => {
      if (!isValidProblemId(id) || !allowedIds.has(id)) return;
      setUpvotedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        storage.setUpvotedIds(Array.from(next));
        return next;
      });
    },
    [allowedIds]
  );

  return { savedIds, upvotedIds, toggleSave, toggleUpvote };
}
