import { RunStatus } from "@lootlab/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ExplorationRunDTO } from "@lootlab/shared";
import { apiGet } from "@/services/api";

export function useRuns(playerReady: boolean) {
  const [runs, setRuns] = useState<ExplorationRunDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!playerReady) return;
    setError(null);
    try {
      const data = await apiGet<ExplorationRunDTO[]>("/api/runs");
      setRuns(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load runs");
    }
  }, [playerReady]);

  const hasActiveRun = useMemo(
    () => runs.some((r) => r.status === RunStatus.Running),
    [runs]
  );

  useEffect(() => {
    if (!playerReady) return;
    refresh().finally(() => setLoading(false));
  }, [playerReady, refresh]);

  useEffect(() => {
    if (!playerReady || !hasActiveRun) return;
    const t = setInterval(() => {
      void refresh();
    }, 15000);
    return () => clearInterval(t);
  }, [playerReady, hasActiveRun, refresh]);

  return { runs, loading, error, refresh, hasActiveRun };
}
