import {
  ExplorationStrategy,
  type CreateRunRequest,
} from "@lootlab/shared";
import { Shield, Skull, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useHunts } from "@/hooks/useHunts";
import { usePlayer } from "@/contexts/PlayerContext";
import { useRuns } from "@/hooks/useRuns";
import { ApiError, apiPost } from "@/services/api";
import { cn } from "@/lib/utils";

const DURATIONS = [1, 4, 8] as const;

const STRATS: {
  id: ExplorationStrategy;
  title: string;
  desc: string;
  icon: typeof Shield;
}[] = [
  {
    id: ExplorationStrategy.Safe,
    title: "Safe",
    desc: "Lower XP & loot focus, much lower death pressure.",
    icon: Shield,
  },
  {
    id: ExplorationStrategy.Balanced,
    title: "Balanced",
    desc: "Default pacing—reliable gains with normal risk.",
    icon: Zap,
  },
  {
    id: ExplorationStrategy.Aggressive,
    title: "Aggressive",
    desc: "Push the hunt for higher rewards and higher death risk.",
    icon: Skull,
  },
];

export function StartRunPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { player } = usePlayer();
  const { hunts, loading: huntsLoading } = useHunts();
  const { refresh: refreshRuns } = useRuns(!!player);

  const [huntId, setHuntId] = useState("");
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]>(1);
  const [strategy, setStrategy] = useState<ExplorationStrategy>(
    ExplorationStrategy.Balanced
  );
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get("huntAreaId");
    if (q) setHuntId(q);
  }, [searchParams]);

  useEffect(() => {
    if (!huntId && hunts.length > 0) {
      setHuntId(hunts[0]!.id);
    }
  }, [hunts, huntId]);

  const selected = hunts.find((h) => h.id === huntId);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!huntId) {
      setErr("Select a hunt area.");
      return;
    }
    setSubmitting(true);
    try {
      const body: CreateRunRequest = {
        huntAreaId: huntId,
        durationHours: duration,
        strategy,
      };
      await apiPost("/api/runs", body);
      await refreshRuns();
      navigate("/history");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Could not start run");
    } finally {
      setSubmitting(false);
    }
  }

  if (!player) {
    return <p className="text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Start exploration</h1>
        <p className="mt-1 text-muted-foreground">
          Choose hunt, duration, and how hard you want to push.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Hunt area</CardTitle>
            <CardDescription>Where are you heading?</CardDescription>
          </CardHeader>
          <CardContent>
            {huntsLoading ? (
              <p className="text-sm text-muted-foreground">Loading areas…</p>
            ) : (
              <Select value={huntId} onValueChange={setHuntId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pick a hunt" />
                </SelectTrigger>
                <SelectContent>
                  {hunts.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.name} (rec. {h.recommendedLevel})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {selected && (
              <p className="mt-3 text-sm text-muted-foreground">
                {selected.monsters.slice(0, 3).join(", ")}
                {selected.monsters.length > 3 ? "…" : ""} · risk modifier{" "}
                {selected.riskModifier}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Duration</CardTitle>
            <CardDescription>How long the expedition lasts (game time).</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {DURATIONS.map((h) => (
              <Button
                key={h}
                type="button"
                variant={duration === h ? "default" : "outline"}
                onClick={() => setDuration(h)}
              >
                {h} hour{h > 1 ? "s" : ""}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Strategy</CardTitle>
            <CardDescription>Adjusts XP, loot, and death pressure.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {STRATS.map(({ id, title, desc, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStrategy(id)}
                className={cn(
                  "flex gap-3 rounded-lg border p-4 text-left transition-colors",
                  strategy === id
                    ? "border-gold/60 bg-gold/10"
                    : "border-border bg-card/40 hover:bg-muted/30"
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 h-5 w-5 shrink-0",
                    strategy === id ? "text-gold" : "text-muted-foreground"
                  )}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{title}</span>
                    {strategy === id && (
                      <Badge variant="gold" className="text-[10px]">
                        selected
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {err && (
          <p className="text-sm text-destructive" role="alert">
            {err}
          </p>
        )}

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Back
          </Button>
          <Button type="submit" disabled={submitting || !huntId}>
            {submitting ? "Starting…" : "Confirm exploration"}
          </Button>
        </div>
      </form>
    </div>
  );
}
