import type {
  ExplorationStrategy,
  ItemRarity,
  RunStatus,
  Vocation,
} from "./enums.js";

export interface PlayerStats {
  health: number;
  mana: number;
  capacity: number;
}

export interface InventoryStack {
  itemId: string;
  name: string;
  quantity: number;
  rarity?: ItemRarity;
}

export interface LootTableEntry {
  itemId: string;
  name: string;
  weight: number;
  rarity: ItemRarity;
}

export interface HuntAreaDTO {
  id: string;
  name: string;
  slug: string;
  difficulty: number;
  recommendedLevel: number;
  monsters: string[];
  xpRange: { min: number; max: number };
  goldRange: { min: number; max: number };
  lootTable: LootTableEntry[];
  riskModifier: number;
}

export interface RunResult {
  xpGained: number;
  goldGained: number;
  itemsFound: InventoryStack[];
  deathsOccurred: number;
  deathOccurred: boolean;
  summary: string;
  notableEvent?: string;
}

export interface ExplorationRunDTO {
  id: string;
  playerId: string;
  huntAreaId: string;
  huntArea?: HuntAreaDTO;
  strategy: ExplorationStrategy;
  durationHours: number;
  status: RunStatus;
  startedAt: string;
  endsAt: string;
  completedAt?: string;
  claimedAt?: string;
  result?: RunResult;
}

export interface PlayerDTO {
  id: string;
  name: string;
  vocation: Vocation;
  level: number;
  xp: number;
  gold: number;
  stats: PlayerStats;
  inventory: InventoryStack[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRunRequest {
  huntAreaId: string;
  durationHours: number;
  strategy: ExplorationStrategy;
}

export interface BootstrapPlayerRequest {
  name?: string;
  vocation?: Vocation;
}
