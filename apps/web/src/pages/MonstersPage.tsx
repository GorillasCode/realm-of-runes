import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { proseBlock, statRow } from "@/components/tibiawiki/wikiDisplay";
import { useTibiaCreatures } from "@/hooks/useTibiaCreatures";
import { cn } from "@/lib/utils";

function rarityVariant(
  r: string | undefined
): "secondary" | "outline" | "gold" | "ember" {
  const x = (r ?? "").toLowerCase();
  if (x.includes("very rare")) return "ember";
  if (x.includes("uncommon")) return "secondary";
  if (x.includes("semi-rare") || x.includes("semi rare")) return "gold";
  if (x === "rare") return "gold";
  return "outline";
}

export function MonstersPage() {
  const {
    listLoading,
    listError,
    search,
    setSearch,
    filteredNames,
    selectedName,
    setSelectedName,
    detail,
    detailLoading,
    detailError,
    lootExpanded,
    setLootExpanded,
    lootPreviewCount,
  } = useTibiaCreatures();

  const loot = detail?.loot ?? [];
  const lootShown =
    lootPreviewCount === undefined ? loot : loot.slice(0, lootPreviewCount);
  const hasMoreLoot = loot.length > (lootPreviewCount ?? loot.length);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Monsters</h1>
        <p className="mt-1 text-muted-foreground">
          Creature data from TibiaWiki (via{" "}
          <a
            className="text-gold underline-offset-4 hover:underline"
            href="https://github.com/benjaminkomen/TibiaWikiApi"
            target="_blank"
            rel="noreferrer"
          >
            TibiaWikiApi
          </a>
          ).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex min-h-[420px] flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Creatures</CardTitle>
            <CardDescription>
              {listLoading
                ? "Loading index…"
                : `${filteredNames.length.toLocaleString()} shown · search filters client-side`}
            </CardDescription>
            <Input
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={listLoading}
              className="mt-2"
            />
          </CardHeader>
          <CardContent className="flex flex-1 flex-col overflow-hidden pt-0">
            {listError && (
              <p className="text-sm text-destructive">{listError}</p>
            )}
            {listLoading && (
              <p className="text-sm text-muted-foreground">Loading creatures…</p>
            )}
            {!listLoading && !listError && (
              <ul
                className="mt-2 max-h-[min(60vh,28rem)] flex-1 overflow-y-auto rounded-md border border-border/60"
                role="listbox"
                aria-label="Creature names"
              >
                {filteredNames.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => setSelectedName(name)}
                      className={cn(
                        "flex w-full items-center px-3 py-2 text-left text-sm transition-colors",
                        selectedName === name
                          ? "bg-gold/15 text-gold"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="min-h-[420px]">
          <CardHeader>
            <CardTitle className="text-lg">Details</CardTitle>
            <CardDescription>
              {selectedName
                ? selectedName
                : "Select a creature from the list."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {!selectedName && (
              <p className="text-muted-foreground">
                Choose a name to load hit points, experience, resistances, loot,
                and bestiary text from the wiki API.
              </p>
            )}
            {selectedName && detailLoading && (
              <p className="text-muted-foreground">Loading…</p>
            )}
            {selectedName && detailError && (
              <p className="text-destructive">{detailError}</p>
            )}
            {selectedName && !detailLoading && !detailError && detail && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-foreground">
                    {detail.name ?? selectedName}
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {statRow("Hit points", detail.hp)}
                  {statRow("Experience", detail.exp)}
                  {statRow("Speed", detail.speed)}
                  {statRow("Armor", detail.armor)}
                  {statRow("Occurrence", detail.occurrence)}
                  {statRow("Class", detail.creatureclass)}
                  {statRow("Bestiary class", detail.bestiaryclass)}
                </div>
                <Separator />
                {proseBlock("Bestiary", detail.bestiarytext)}
                {proseBlock("Behaviour", detail.behaviour)}
                {proseBlock("Location", detail.location)}
                {detail.sounds && detail.sounds.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Sounds
                    </p>
                    <ul className="mt-1 list-inside list-disc text-sm text-foreground">
                      {detail.sounds.map((s, idx) => (
                        <li key={`${idx}-${s}`}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {loot.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Loot
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {lootShown.map((l, i) => (
                        <Badge
                          key={`${i}-${l.itemName ?? ""}`}
                          variant={rarityVariant(l.rarity)}
                          className="max-w-full whitespace-normal text-left text-[11px] leading-tight"
                          title={l.rarity}
                        >
                          {l.amount ? `${l.amount}× ` : ""}
                          {l.itemName ?? "?"}
                        </Badge>
                      ))}
                    </div>
                    {hasMoreLoot && !lootExpanded && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-8 px-2 text-gold"
                        onClick={() => setLootExpanded(true)}
                      >
                        Show all {loot.length} drops
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
