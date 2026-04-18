import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { TibiaWikiMaps } from "@/components/tibiawiki/TibiaWikiMaps";
import { proseBlock, statRow } from "@/components/tibiawiki/wikiDisplay";
import { useTibiaWikiListDetail } from "@/hooks/useTibiaWikiListDetail";
import { cn } from "@/lib/utils";
import type { TibiaHuntingPlace } from "@/types/tibiawiki";

export function HuntingPlacesPage() {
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
  } = useTibiaWikiListDetail<TibiaHuntingPlace>({
    listPath: "/api/tibiawiki/huntingplaces",
    detailPathPrefix: "/api/tibiawiki/huntingplaces",
    listErrorMessage: "Failed to load hunting places",
    detailErrorMessage: "Failed to load hunting place",
  });

  const lower = detail?.lowerlevels ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">
          Hunting places
        </h1>
        <p className="mt-1 text-muted-foreground">
          TibiaWiki hunting grounds (not LootLab hunt runs). Data via{" "}
          <a
            className="text-gold underline-offset-4 hover:underline"
            href="https://github.com/benjaminkomen/TibiaWikiApi"
            target="_blank"
            rel="noreferrer"
          >
            TibiaWikiApi
          </a>
          .
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex min-h-[420px] flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Places</CardTitle>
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
              <p className="text-sm text-muted-foreground">
                Loading hunting places…
              </p>
            )}
            {!listLoading && !listError && (
              <ul
                className="mt-2 max-h-[min(60vh,28rem)] flex-1 overflow-y-auto rounded-md border border-border/60"
                role="listbox"
                aria-label="Hunting place names"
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
                : "Select a hunting place from the list."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {!selectedName && (
              <p className="text-muted-foreground">
                Choose a name to load city, recommended levels, loot and
                experience ratings, and location notes.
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
                  {statRow("City", detail.city)}
                  {statRow("Vocation", detail.vocation)}
                  {statRow("Loot", detail.loot)}
                  {statRow("Experience", detail.exp)}
                  {statRow("Best loot", detail.bestloot)}
                  {statRow("Implemented", detail.implemented)}
                  {statRow("Lvl (mage)", detail.lvlmages)}
                  {statRow("Lvl (knight)", detail.lvlknights)}
                  {statRow("Lvl (paladin)", detail.lvlpaladins)}
                  {statRow("Skill (paladin)", detail.skpaladins)}
                  {statRow("Skill (knight)", detail.skknights)}
                  {statRow("Skill (mage)", detail.skmages)}
                  {statRow("Def (knight)", detail.defknights)}
                </div>
                <TibiaWikiMaps
                  heading="Location maps"
                  name={detail.name ?? selectedName}
                  map={detail.map}
                  map2={detail.map2}
                />
                <Separator />
                {proseBlock("Location", detail.location)}
                {lower.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Lower levels
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {lower.map((lvl, i) => (
                        <div
                          key={`${lvl.areaname ?? i}-${i}`}
                          className="rounded-md border border-border/60 bg-muted/30 p-3 text-xs"
                        >
                          <p className="font-medium text-foreground">
                            {lvl.areaname ?? "Area"}
                          </p>
                          <div className="mt-2 grid grid-cols-3 gap-1 text-muted-foreground">
                            <span>M {lvl.lvlmages ?? "—"}</span>
                            <span>K {lvl.lvlknights ?? "—"}</span>
                            <span>P {lvl.lvlpaladins ?? "—"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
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
