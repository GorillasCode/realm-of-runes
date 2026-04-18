import { useCallback, useState } from "react";
import { tibiaWikiFileImageSrc } from "@/lib/tibiaWikiImages";
import { cn } from "@/lib/utils";

type Slot = "map" | "map2";

export function TibiaWikiMaps({
  name,
  map,
  map2,
  heading = "Maps",
  className,
}: {
  name?: string;
  map?: string;
  map2?: string;
  /** Section label above the figures */
  heading?: string;
  className?: string;
}) {
  const [broken, setBroken] = useState<Partial<Record<Slot, true>>>({});

  const onFail = useCallback((slot: Slot) => {
    setBroken((b) => ({ ...b, [slot]: true }));
  }, []);

  const primary = tibiaWikiFileImageSrc(map);
  const secondary = tibiaWikiFileImageSrc(map2);

  if (!primary && !secondary) return null;

  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {heading}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {primary && (
          <figure className="space-y-2">
            {!broken.map ? (
              <a
                href={primary}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-md border border-border/60 bg-muted/20 p-1 transition-opacity hover:opacity-90"
                title="Open full image"
              >
                <img
                  src={primary}
                  alt={name ? `Map for ${name}` : "Location map"}
                  className="mx-auto max-h-56 w-full object-contain object-center"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => onFail("map")}
                />
              </a>
            ) : (
              <p className="rounded-md border border-dashed border-border/60 bg-muted/20 px-3 py-6 text-center text-xs text-muted-foreground">
                Could not load map{" "}
                <span className="font-mono text-foreground/80">{map}</span>
              </p>
            )}
            <figcaption className="text-center text-xs text-muted-foreground">
              {map}
            </figcaption>
          </figure>
        )}
        {secondary && (
          <figure className="space-y-2">
            {!broken.map2 ? (
              <a
                href={secondary}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-md border border-border/60 bg-muted/20 p-1 transition-opacity hover:opacity-90"
                title="Open full image"
              >
                <img
                  src={secondary}
                  alt={name ? `Secondary map for ${name}` : "Secondary map"}
                  className="mx-auto max-h-56 w-full object-contain object-center"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => onFail("map2")}
                />
              </a>
            ) : (
              <p className="rounded-md border border-dashed border-border/60 bg-muted/20 px-3 py-6 text-center text-xs text-muted-foreground">
                Could not load map{" "}
                <span className="font-mono text-foreground/80">{map2}</span>
              </p>
            )}
            <figcaption className="text-center text-xs text-muted-foreground">
              {map2}
            </figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
