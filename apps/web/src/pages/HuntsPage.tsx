import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useHunts } from "@/hooks/useHunts";
import { ItemRarity } from "@lootlab/shared";

function riskLabel(mod: number): { text: string; variant: "secondary" | "gold" | "ember" | "destructive" } {
  if (mod < 0.5) return { text: "Low risk", variant: "secondary" };
  if (mod < 0.95) return { text: "Moderate", variant: "gold" };
  if (mod < 1.1) return { text: "High", variant: "ember" };
  return { text: "Extreme", variant: "destructive" };
}

function rarityBadge(
  r: ItemRarity
): "ember" | "gold" | "secondary" | "outline" {
  switch (r) {
    case ItemRarity.Epic:
      return "ember";
    case ItemRarity.Rare:
      return "gold";
    case ItemRarity.Uncommon:
      return "secondary";
    default:
      return "outline";
  }
}

export function HuntsPage() {
  const { hunts, loading, error } = useHunts();

  if (loading) {
    return <p className="text-muted-foreground">Loading hunt atlas…</p>;
  }
  if (error) {
    return <p className="text-destructive">{error}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Hunt atlas</h1>
        <p className="mt-1 text-muted-foreground">
          Compare difficulty, recommended level, and possible drops.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {hunts.map((h) => {
          const risk = riskLabel(h.riskModifier);
          return (
            <Card key={h.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{h.name}</CardTitle>
                  <Badge variant={risk.variant}>{risk.text}</Badge>
                </div>
                <CardDescription>
                  Rec. level {h.recommendedLevel} · difficulty {h.difficulty}/10
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3 text-sm">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Monsters
                  </p>
                  <p className="mt-1 text-foreground">{h.monsters.join(", ")}</p>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">XP / hr</span>
                    <p className="font-medium text-foreground">
                      {h.xpRange.min.toLocaleString()} –{" "}
                      {h.xpRange.max.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Gold / hr</span>
                    <p className="font-medium text-foreground">
                      {h.goldRange.min.toLocaleString()} –{" "}
                      {h.goldRange.max.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Loot table
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {h.lootTable.slice(0, 8).map((l) => (
                      <Badge
                        key={l.itemId}
                        variant={rarityBadge(l.rarity)}
                        className="text-[10px]"
                      >
                        {l.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" asChild>
                  <Link to={`/runs/new?huntAreaId=${encodeURIComponent(h.id)}`}>
                    Plan expedition
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
