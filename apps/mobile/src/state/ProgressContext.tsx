import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { loadProgress, saveProgress, type StoredProgress } from "./progressStore";

interface ProgressContextValue {
  progress: StoredProgress | null;
  loading: boolean;
  setProgress: (next: StoredProgress) => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgressState] = useState<StoredProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadProgress().then((stored) => {
      if (!cancelled) {
        setProgressState(stored);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setProgress = useCallback(async (next: StoredProgress) => {
    await saveProgress(next);
    setProgressState(next);
  }, []);

  const value = useMemo(() => ({ progress, loading, setProgress }), [progress, loading, setProgress]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within a ProgressProvider");
  return ctx;
}
