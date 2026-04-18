import type { LootTableEntry } from "@lootlab/shared";
import type { ExplorationRunDocument } from "../models/ExplorationRun.js";
import type { HuntAreaDocument } from "../models/HuntArea.js";
import type { PlayerDocument } from "../models/Player.js";
import type { HuntAreaLean } from "../repositories/huntRepository.js";
import type {
  ExplorationRunDTO,
  HuntAreaDTO,
  PlayerDTO,
} from "@lootlab/shared";

function toIso(d: Date | undefined | null): string | undefined {
  return d ? d.toISOString() : undefined;
}

export function playerToDTO(p: PlayerDocument): PlayerDTO {
  return {
    id: p._id.toString(),
    name: p.name,
    vocation: p.vocation,
    level: p.level,
    xp: p.xp,
    gold: p.gold,
    stats: { ...p.stats },
    inventory: p.inventory.map((i) => ({ ...i })),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

type HuntLike = HuntAreaLean | HuntAreaDocument;

export function huntToDTO(h: HuntLike): HuntAreaDTO {
  const xpMin = h.xpRange?.min ?? 0;
  const xpMax = h.xpRange?.max ?? 0;
  const gMin = h.goldRange?.min ?? 0;
  const gMax = h.goldRange?.max ?? 0;
  return {
    id: String(h._id),
    name: h.name,
    slug: h.slug,
    difficulty: h.difficulty,
    recommendedLevel: h.recommendedLevel,
    monsters: [...h.monsters],
    xpRange: { min: xpMin, max: xpMax },
    goldRange: { min: gMin, max: gMax },
    lootTable: (h.lootTable ?? []).map((e: LootTableEntry) => ({ ...e })),
    riskModifier: h.riskModifier,
  };
}

export function runToDTO(r: ExplorationRunDocument): ExplorationRunDTO {
  const huntAreaIdRaw = r.huntAreaId;
  const huntAreaId =
    typeof huntAreaIdRaw === "object" &&
    huntAreaIdRaw !== null &&
    "_id" in huntAreaIdRaw
      ? String(huntAreaIdRaw._id)
      : String(huntAreaIdRaw);

  let huntArea: HuntAreaDTO | undefined;
  if (
    typeof huntAreaIdRaw === "object" &&
    huntAreaIdRaw !== null &&
    "slug" in huntAreaIdRaw
  ) {
    huntArea = huntToDTO(huntAreaIdRaw as unknown as HuntLike);
  }

  return {
    id: r._id.toString(),
    playerId: String(r.playerId),
    huntAreaId,
    huntArea,
    strategy: r.strategy,
    durationHours: r.durationHours,
    status: r.status,
    startedAt: r.startedAt.toISOString(),
    endsAt: r.endsAt.toISOString(),
    completedAt: toIso(r.completedAt),
    claimedAt: toIso(r.claimedAt),
    result: r.result
      ? {
          ...r.result,
          itemsFound: r.result.itemsFound.map((i) => ({ ...i })),
        }
      : undefined,
  };
}
