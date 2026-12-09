import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { loadManifest, type Manifest } from "#lib/dataset.ts";

interface ManifestState {
  manifest: Manifest | null;
  error: string | null;
  retry: () => void;
}

const ManifestContext = createContext<ManifestState>({ manifest: null, error: null, retry: () => {} });

export function ManifestProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<ManifestState, "retry">>({ manifest: null, error: null });

  const retry = useCallback((): void => {
    setState({ manifest: null, error: null });
    setAttempt(value => value + 1);
  }, []);

  useEffect(() => {
    let alive = true;
    loadManifest()
      .then(manifest => {
        if (alive) setState({ manifest, error: null });
      })
      .catch(error => {
        if (alive) setState({ manifest: null, error: error instanceof Error ? error.message : String(error) });
      });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const value = useMemo(() => ({ ...state, retry }), [state, retry]);

  return <ManifestContext.Provider value={value}>{children}</ManifestContext.Provider>;
}

export function useManifest(): ManifestState {
  return useContext(ManifestContext);
}
