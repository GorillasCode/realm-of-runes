import type { BootstrapPlayerRequest, PlayerDTO } from "@lootlab/shared";
import { Vocation } from "@lootlab/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiError, apiGet, apiPost } from "@/services/api";

type PlayerContextValue = {
  player: PlayerDTO | null;
  loading: boolean;
  error: string | null;
  needsCharacter: boolean;
  refresh: () => Promise<void>;
  completeSetup: (body: BootstrapPlayerRequest) => Promise<void>;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<PlayerDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsCharacter, setNeedsCharacter] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const p = await apiGet<PlayerDTO>("/api/player");
      setPlayer(p);
      setNeedsCharacter(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setPlayer(null);
        setNeedsCharacter(true);
        return;
      }
      setError(e instanceof Error ? e.message : "Failed to load player");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const p = await apiGet<PlayerDTO>("/api/player");
        if (!cancelled) {
          setPlayer(p);
          setNeedsCharacter(false);
        }
      } catch (e) {
        if (!cancelled) {
          if (e instanceof ApiError && e.status === 404) {
            setPlayer(null);
            setNeedsCharacter(true);
          } else {
            setError(
              e instanceof Error ? e.message : "Failed to load player"
            );
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const completeSetup = useCallback(async (body: BootstrapPlayerRequest) => {
    setError(null);
    const p = await apiPost<PlayerDTO, BootstrapPlayerRequest>(
      "/api/player/bootstrap",
      body
    );
    setPlayer(p);
    setNeedsCharacter(false);
  }, []);

  const value = useMemo(
    () => ({
      player,
      loading,
      error,
      needsCharacter,
      refresh,
      completeSetup,
    }),
    [player, loading, error, needsCharacter, refresh, completeSetup]
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }
  return ctx;
}

export const VOCATION_OPTIONS = [
  Vocation.Knight,
  Vocation.Paladin,
  Vocation.Sorcerer,
  Vocation.Druid,
] as const;
