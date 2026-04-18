import { useCallback, useEffect, useState } from "react";
import type { HuntAreaDTO } from "@lootlab/shared";
import { apiGet } from "@/services/api";

export function useHunts() {
  const [hunts, setHunts] = useState<HuntAreaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const data = await apiGet<HuntAreaDTO[]>("/api/hunts");
      setHunts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load hunts");
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  return { hunts, loading, error, refresh };
}
