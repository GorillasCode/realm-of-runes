import {
  ExplorationStrategy,
  Vocation,
  type InventoryStack,
  type LootTableEntry,
  type RunResult,
} from "@lootlab/shared";

export interface SimulationHuntInput {
  name: string;
  slug: string;
  difficulty: number;
  recommendedLevel: number;
  xpRange: { min: number; max: number };
  goldRange: { min: number; max: number };
  lootTable: LootTableEntry[];
  riskModifier: number;
}

export interface SimulationInput {
  vocation: Vocation;
  level: number;
  strategy: ExplorationStrategy;
  durationHours: number;
  hunt: SimulationHuntInput;
}

function strategyMods(strategy: ExplorationStrategy) {
  switch (strategy) {
    case ExplorationStrategy.Safe:
      return { xp: 0.85, loot: 0.9, risk: 0.6 };
    case ExplorationStrategy.Balanced:
      return { xp: 1, loot: 1, risk: 1 };
    case ExplorationStrategy.Aggressive:
      return { xp: 1.2, loot: 1.15, risk: 1.5 };
  }
}

function vocationXpMultiplier(vocation: Vocation): number {
  switch (vocation) {
    case Vocation.Knight:
      return 1.03;
    case Vocation.Paladin:
      return 1.05;
    case Vocation.Sorcerer:
      return 1.08;
    case Vocation.Druid:
      return 1.06;
    default:
      return 1;
  }
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function randBetween(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function ratioTuning(r: number): number {
  return clamp((r - 0.35) / (1.5 - 0.35), 0, 1);
}

function pickWeightedLoot(table: LootTableEntry[]): LootTableEntry {
  const total = table.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * total;
  for (const e of table) {
    roll -= e.weight;
    if (roll <= 0) return e;
  }
  return table[table.length - 1]!;
}

function mergeStacks(
  acc: Map<string, InventoryStack>,
  item: LootTableEntry,
  qty: number
): void {
  const cur = acc.get(item.itemId);
  if (cur) cur.quantity += qty;
  else
    acc.set(item.itemId, {
      itemId: item.itemId,
      name: item.name,
      quantity: qty,
      rarity: item.rarity,
    });
}

const NOTABLE_EVENTS: Record<string, string[]> = {
  "orc-camp": [
    "You stumbled upon a hidden orc supply stash.",
    "A wandering merchant traded rumors for a few coins.",
    "Tracks led you to a minor shrine covered in moss.",
  ],
  "dragon-lair": [
    "Heat haze parted, revealing a vein of molten glass.",
    "You found scorched bones arranged in a strange pattern.",
    "A distant roar shook dust from the cavern ceiling.",
  ],
  "demon-cave": [
    "Whispers promised power—you declined and pressed on.",
    "A sigil flared, then faded into harmless smoke.",
    "Cold iron charms you carried seemed to hum in the dark.",
  ],
};

/**
 * Power ratio → hourly XP/gold from hunt ranges → strategy & vocation modifiers
 * → aggregate with variance → one compound death chance for the whole trip → loot rolls.
 */
export function simulateExploration(input: SimulationInput): RunResult {
  const { vocation, level, strategy, durationHours, hunt } = input;
  const mods = strategyMods(strategy);
  const r = clamp(level / hunt.recommendedLevel, 0.35, 1.5);
  const t = ratioTuning(r);

  const xpPerHourBase = lerp(hunt.xpRange.min, hunt.xpRange.max, t);
  const goldPerHourBase = lerp(hunt.goldRange.min, hunt.goldRange.max, t);

  const variance = randBetween(0.92, 1.08);

  let xpGained =
    xpPerHourBase *
    durationHours *
    mods.xp *
    vocationXpMultiplier(vocation) *
    variance;
  let goldGained =
    goldPerHourBase * durationHours * mods.loot * randBetween(0.94, 1.06);

  const pHour =
    (0.012 * hunt.riskModifier * mods.risk) / Math.max(r, 0.55);
  const deathChance = 1 - Math.pow(1 - Math.min(pHour, 0.35), durationHours);
  const deathOccurred = Math.random() < deathChance;
  const deathsOccurred = deathOccurred ? 1 : 0;

  if (deathOccurred) {
    xpGained *= 0.5;
    goldGained *= 0.5;
  }

  xpGained = Math.round(xpGained);
  goldGained = Math.round(goldGained);

  const lootMap = new Map<string, InventoryStack>();
  const lootRolls = Math.max(
    1,
    Math.round(
      durationHours *
        randBetween(1.1, 2.2) *
        mods.loot *
        (1 + hunt.difficulty * 0.06)
    )
  );

  for (let i = 0; i < lootRolls; i++) {
    if (Math.random() < 0.55) {
      const picked = pickWeightedLoot(hunt.lootTable);
      const qty = Math.max(
        1,
        Math.round(randBetween(1, 1 + hunt.difficulty * 0.2))
      );
      mergeStacks(lootMap, picked, qty);
    }
  }

  if (deathOccurred) {
    for (const stack of lootMap.values()) {
      if (Math.random() < 0.5) {
        stack.quantity = Math.max(1, Math.floor(stack.quantity * 0.45));
      }
    }
  }

  let notableEvent: string | undefined;
  const pool = NOTABLE_EVENTS[hunt.slug];
  if (pool && Math.random() < 0.12) {
    notableEvent = pool[Math.floor(Math.random() * pool.length)];
  }

  const itemsFound = [...lootMap.values()];
  const rareCount = itemsFound.filter(
    (i) => i.rarity === "rare" || i.rarity === "epic"
  ).length;

  const survived = !deathOccurred ? "survived" : "limped back from";
  const itemPhrase =
    itemsFound.length === 0
      ? "no notable loot"
      : rareCount > 0
        ? `${rareCount} rare item${rareCount > 1 ? "s" : ""} among the haul`
        : `${itemsFound.length} stack${itemsFound.length > 1 ? "s" : ""} of loot`;

  const summary = `Your ${vocation} ${survived} ${durationHours} hour${
    durationHours > 1 ? "s" : ""
  } in ${hunt.name} and returned with ${xpGained.toLocaleString("en-US")} XP, ${goldGained.toLocaleString(
    "en-US"
  )} gold, and ${itemPhrase}.${deathOccurred ? " The hunt took a heavy toll—gains were reduced." : ""}`;

  return {
    xpGained,
    goldGained,
    itemsFound,
    deathsOccurred,
    deathOccurred,
    summary,
    notableEvent,
  };
}
