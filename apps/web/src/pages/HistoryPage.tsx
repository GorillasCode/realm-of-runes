import { RunStatus } from "@lootlab/shared";
import { Eye, Gift } from "lucide-react";
import { useState } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlayer } from "@/contexts/PlayerContext";
import { useRuns } from "@/hooks/useRuns";
import type { ExplorationRunDTO } from "@lootlab/shared";
import { ApiError, apiPost } from "@/services/api";

function statusVariant(
  s: RunStatus
): "secondary" | "gold" | "ember" | "outline" {
  switch (s) {
    case RunStatus.Running:
      return "ember";
    case RunStatus.Completed:
      return "gold";
    case RunStatus.Claimed:
      return "secondary";
    default:
      return "outline";
  }
}

export function HistoryPage() {
  const { player } = usePlayer();
  const { runs, loading, error, refresh } = useRuns(!!player);
  const [detail, setDetail] = useState<ExplorationRunDTO | null>(null);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [claimErr, setClaimErr] = useState<string | null>(null);

  async function claim(id: string) {
    setClaimErr(null);
    setClaiming(id);
    try {
      await apiPost(`/api/runs/${id}/claim`, {});
      await refresh();
      setDetail(null);
    } catch (e) {
      setClaimErr(e instanceof ApiError ? e.message : "Claim failed");
    } finally {
      setClaiming(null);
    }
  }

  if (!player) {
    return <p className="text-muted-foreground">Loading…</p>;
  }
  if (loading) {
    return <p className="text-muted-foreground">Loading expedition log…</p>;
  }
  if (error) {
    return <p className="text-destructive">{error}</p>;
  }

  const running = runs.filter((r) => r.status === RunStatus.Running);
  const done = runs.filter(
    (r) =>
      r.status === RunStatus.Completed ||
      r.status === RunStatus.Claimed
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Expedition log</h1>
        <p className="mt-1 text-muted-foreground">
          Review outcomes and claim rewards when a run finishes.
        </p>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({runs.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({running.length})</TabsTrigger>
          <TabsTrigger value="done">Finished ({done.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          <RunList
            items={runs}
            onDetail={setDetail}
            onClaim={claim}
            claiming={claiming}
          />
        </TabsContent>
        <TabsContent value="active" className="space-y-4">
          <RunList
            items={running}
            onDetail={setDetail}
            onClaim={claim}
            claiming={claiming}
          />
        </TabsContent>
        <TabsContent value="done" className="space-y-4">
          <RunList
            items={done}
            onDetail={setDetail}
            onClaim={claim}
            claiming={claiming}
          />
        </TabsContent>
      </Tabs>

      {claimErr && (
        <p className="text-sm text-destructive" role="alert">
          {claimErr}
        </p>
      )}

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {detail.huntArea?.name ?? "Exploration"}
                </DialogTitle>
                <DialogDescription>
                  {detail.strategy} · {detail.durationHours}h ·{" "}
                  {new Date(detail.startedAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge variant={statusVariant(detail.status)}>
                    {detail.status}
                  </Badge>
                </div>
                {detail.result ? (
                  <>
                    <p className="leading-relaxed text-foreground">
                      {detail.result.summary}
                    </p>
                    {detail.result.notableEvent && (
                      <p className="rounded-md border border-gold/30 bg-gold/5 p-3 text-gold">
                        {detail.result.notableEvent}
                      </p>
                    )}
                    <Separator />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-muted-foreground">XP</span>
                        <p className="font-medium">
                          +{detail.result.xpGained.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Gold</span>
                        <p className="font-medium">
                          +{detail.result.goldGained.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {detail.result.deathOccurred && (
                      <p className="text-ember text-sm">
                        Death occurred—payouts were reduced.
                      </p>
                    )}
                    {detail.result.itemsFound.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs uppercase text-muted-foreground">
                          Items rolled
                        </p>
                        <ul className="space-y-1">
                          {detail.result.itemsFound.map((i) => (
                            <li
                              key={i.itemId}
                              className="flex justify-between rounded bg-muted/20 px-2 py-1"
                            >
                              <span>{i.name}</span>
                              <span>×{i.quantity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {detail.status === RunStatus.Completed && (
                      <Button
                        className="w-full"
                        onClick={() => claim(detail.id)}
                        disabled={claiming === detail.id}
                      >
                        <Gift className="mr-2 h-4 w-4" />
                        {claiming === detail.id ? "Claiming…" : "Claim rewards"}
                      </Button>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground">
                    {detail.status === RunStatus.Running
                      ? `Run in progress—resolves around ${new Date(detail.endsAt).toLocaleString()}.`
                      : "No result snapshot yet."}
                  </p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RunList({
  items,
  onDetail,
  onClaim,
  claiming,
}: {
  items: ExplorationRunDTO[];
  onDetail: (r: ExplorationRunDTO) => void;
  onClaim: (id: string) => void;
  claiming: string | null;
}) {
  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Nothing here yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((r) => (
        <Card key={r.id}>
          <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-base">
                {r.huntArea?.name ?? "Hunt"}
              </CardTitle>
              <CardDescription>
                {r.strategy} · {r.durationHours}h · started{" "}
                {new Date(r.startedAt).toLocaleDateString()}
              </CardDescription>
            </div>
            <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => onDetail(r)}>
              <Eye className="mr-1 h-4 w-4" />
              Details
            </Button>
            {r.status === RunStatus.Completed && (
              <Button
                size="sm"
                onClick={() => onClaim(r.id)}
                disabled={claiming === r.id}
              >
                <Gift className="mr-1 h-4 w-4" />
                Claim
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
