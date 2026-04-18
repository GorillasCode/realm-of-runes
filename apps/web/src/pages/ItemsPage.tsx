import { useEffect, useState } from "react";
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
import { useTibiaWikiListDetail } from "@/hooks/useTibiaWikiListDetail";
import { cn } from "@/lib/utils";
import type { TibiaItem } from "@/types/tibiawiki";

const DROPPEDBY_PREVIEW = 16;

export function ItemsPage() {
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
  } = useTibiaWikiListDetail<TibiaItem>({
    listPath: "/api/tibiawiki/items",
    detailPathPrefix: "/api/tibiawiki/items",
    listErrorMessage: "Failed to load items",
    detailErrorMessage: "Failed to load item",
  });

  const [droppedByExpanded, setDroppedByExpanded] = useState(false);
  useEffect(() => {
    setDroppedByExpanded(false);
  }, [selectedName]);

  const droppedBy = detail?.droppedby ?? [];
  const droppedShown =
    droppedByExpanded || droppedBy.length <= DROPPEDBY_PREVIEW
      ? droppedBy
      : droppedBy.slice(0, DROPPEDBY_PREVIEW);
  const hasMoreDroppedBy =
    droppedBy.length > DROPPEDBY_PREVIEW && !droppedByExpanded;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Items</h1>
        <p className="mt-1 text-muted-foreground">
          Pickupable items and equipment from TibiaWiki (via{" "}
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
            <CardTitle className="text-lg">Item index</CardTitle>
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
              <p className="text-sm text-muted-foreground">Loading items…</p>
            )}
            {!listLoading && !listError && (
              <ul
                className="mt-2 max-h-[min(60vh,28rem)] flex-1 overflow-y-auto rounded-md border border-border/60"
                role="listbox"
                aria-label="Item names"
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
                : "Select an item from the list."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {!selectedName && (
              <p className="text-muted-foreground">
                Choose a name to load weight, value, combat stats, and drop
                sources from the wiki API.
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
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  {detail.name ?? selectedName}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {statRow("Weight", detail.weight)}
                  {statRow("Value", detail.value)}
                  {statRow("NPC value", detail.npcvalue)}
                  {statRow("Attack", detail.attack)}
                  {statRow("Defense", detail.defense)}
                  {statRow("Def. mod", detail.defensemod)}
                  {statRow("Class", detail.objectclass)}
                  {statRow("Type", detail.primarytype)}
                  {statRow("Slot", detail.slot)}
                  {statRow("Weapon type", detail.weapontype)}
                  {statRow("Hands", detail.hands)}
                  {statRow("Level", detail.levelrequired)}
                  {statRow("Pickupable", detail.pickupable)}
                  {statRow("Marketable", detail.marketable)}
                  {statRow("Usable", detail.usable)}
                </div>
                <Separator />
                {proseBlock("Notes", detail.notes)}
                {droppedBy.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Dropped by
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {droppedShown.map((mob, i) => (
                        <Badge
                          key={`${i}-${mob}`}
                          variant="secondary"
                          className="text-[11px]"
                        >
                          {mob}
                        </Badge>
                      ))}
                    </div>
                    {hasMoreDroppedBy && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-8 px-2 text-gold"
                        onClick={() => setDroppedByExpanded(true)}
                      >
                        Show all {droppedBy.length} creatures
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
