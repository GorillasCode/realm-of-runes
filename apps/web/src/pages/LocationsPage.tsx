import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TibiaWikiMaps } from "@/components/tibiawiki/TibiaWikiMaps";
import { statRow } from "@/components/tibiawiki/wikiDisplay";
import { useTibiaWikiListDetail } from "@/hooks/useTibiaWikiListDetail";
import { cn } from "@/lib/utils";
import type { TibiaLocation } from "@/types/tibiawiki";

export function LocationsPage() {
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
  } = useTibiaWikiListDetail<TibiaLocation>({
    listPath: "/api/tibiawiki/locations",
    detailPathPrefix: "/api/tibiawiki/locations",
    listErrorMessage: "Failed to load locations",
    detailErrorMessage: "Failed to load location",
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Locations</h1>
        <p className="mt-1 text-muted-foreground">
          Cities and notable places from TibiaWiki, with world maps where
          available. Data via{" "}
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
              <p className="text-sm text-muted-foreground">Loading…</p>
            )}
            {!listLoading && !listError && (
              <ul
                className="mt-2 max-h-[min(60vh,28rem)] flex-1 overflow-y-auto rounded-md border border-border/60"
                role="listbox"
                aria-label="Location names"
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
                : "Select a location from the list."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {!selectedName && (
              <p className="text-muted-foreground">
                Choose a name to load maps and geography fields from the wiki.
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
                  {statRow("Ruler", detail.ruler)}
                  {statRow("Organization", detail.organization)}
                  {statRow("Near", detail.near)}
                  {statRow("Implemented", detail.implemented)}
                  {statRow("Population", detail.population)}
                </div>
                <TibiaWikiMaps
                  heading="World maps"
                  name={detail.name ?? selectedName}
                  map={detail.map}
                  map2={detail.map2}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
