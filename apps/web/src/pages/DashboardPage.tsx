import { RunStatus, formatNumber, xpBar } from "@lootlab/shared";
import { Coins, Package, Sparkles, Swords, Timer } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { usePlayer } from "@/contexts/PlayerContext";
import { useRuns } from "@/hooks/useRuns";

function formatRemaining(endsAt: string): string {
  const end = new Date(endsAt).getTime();
  const now = Date.now();
  const ms = Math.max(0, end - now);
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const rm = m % 60;
    return `${h}h ${rm}m`;
  }
  return `${m}m ${s}s`;
}

export function DashboardPage() {
  const { player, loading, error } = usePlayer();
  const { runs, refresh, hasActiveRun } = useRuns(!!player);

  const activeRun = useMemo(
    () => runs.find((r) => r.status === RunStatus.Running),
    [runs]
  );

  if (loading || !player) {
    return (
      <div className="text-center text-muted-foreground">
        {error ?? "Loading adventurer…"}
      </div>
    );
  }

  const bar = xpBar(player.level, player.xp);
  const topLoot = [...player.inventory]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-foreground">
          Command center
        </h1>
        <p className="mt-1 text-muted-foreground">
          Track your character, active expedition, and haul.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex flex-wrap items-center gap-2">
                <Swords className="h-5 w-5 text-gold" />
                {player.name}
              </CardTitle>
              <CardDescription>
                Level {player.level} · {player.vocation}
              </CardDescription>
            </div>
            <Badge variant="gold">{player.vocation}</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-muted-foreground">Experience</span>
                <span>
                  {formatNumber(player.xp)} / {formatNumber(bar.need)} XP
                </span>
              </div>
              <Progress value={bar.percent} />
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Coins className="h-4 w-4 text-gold" />
                  <span className="text-xs uppercase tracking-wide">Gold</span>
                </div>
                <p className="mt-1 font-display text-2xl text-foreground">
                  {formatNumber(player.gold)}
                </p>
              </div>
              <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-ember" />
                  <span className="text-xs uppercase tracking-wide">Level</span>
                </div>
                <p className="mt-1 font-display text-2xl text-foreground">
                  {player.level}
                </p>
              </div>
              <div className="col-span-2 rounded-lg border border-border/60 bg-muted/20 p-4 sm:col-span-1">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Package className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-wide">
                    Inventory slots
                  </span>
                </div>
                <p className="mt-1 font-display text-2xl text-foreground">
                  {player.inventory.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-ember" />
              Active exploration
            </CardTitle>
            <CardDescription>
              Async runs resolve in the background—check back after the timer.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeRun ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-foreground">
                    {activeRun.huntArea?.name ?? "Unknown hunt"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activeRun.strategy} · {activeRun.durationHours}h · ends{" "}
                    <span className="text-gold">
                      {formatRemaining(activeRun.endsAt)}
                    </span>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => void refresh()}>
                  Refresh status
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground">No run in progress.</p>
                <Button asChild>
                  <Link to="/runs/new">Start exploration</Link>
                </Button>
              </div>
            )}
            {hasActiveRun && (
              <p className="mt-3 text-xs text-muted-foreground">
                Status syncs every 15s while a run is active.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Inventory highlights</CardTitle>
            <CardDescription>Heaviest stacks in your pack.</CardDescription>
          </CardHeader>
          <CardContent>
            {topLoot.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No loot yet—complete a hunt and claim the results.
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {topLoot.map((item) => (
                  <li
                    key={item.itemId}
                    className="flex items-center justify-between rounded-md border border-border/50 bg-muted/10 px-3 py-2 text-sm"
                  >
                    <span>{item.name}</span>
                    <Badge variant="secondary">×{item.quantity}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
