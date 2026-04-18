import { useEffect, useState } from "react";
import type { TibiaCreature } from "@/types/tibiawiki";
import { useTibiaWikiListDetail } from "./useTibiaWikiListDetail";

const LOOT_PREVIEW = 12;

export function useTibiaCreatures() {
  const core = useTibiaWikiListDetail<TibiaCreature>({
    listPath: "/api/tibiawiki/creatures",
    detailPathPrefix: "/api/tibiawiki/creatures",
    listErrorMessage: "Failed to load creatures",
    detailErrorMessage: "Failed to load creature",
  });

  const [lootExpanded, setLootExpanded] = useState(false);

  useEffect(() => {
    setLootExpanded(false);
  }, [core.selectedName]);

  const lootPreviewCount = lootExpanded ? undefined : LOOT_PREVIEW;

  return {
    ...core,
    lootExpanded,
    setLootExpanded,
    lootPreviewCount,
  };
}
