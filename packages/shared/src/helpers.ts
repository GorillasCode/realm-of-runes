import { Vocation } from "./enums.js";
import type { PlayerStats } from "./types.js";

/** XP required to advance from current level to the next. */
export function xpForNextLevel(level: number): number {
  return Math.max(1, level) * 1000;
}

/** `xp` is XP accumulated toward the next level (not lifetime total). */
export function xpBar(level: number, xp: number): {
  need: number;
  xpToNext: number;
  percent: number;
} {
  const need = xpForNextLevel(level);
  const clamped = Math.max(0, xp);
  return {
    need,
    xpToNext: Math.max(0, need - clamped),
    percent: Math.min(100, Math.round((clamped / need) * 100)),
  };
}

export function defaultStatsForVocation(vocation: Vocation): PlayerStats {
  switch (vocation) {
    case Vocation.Knight:
      return { health: 185, mana: 50, capacity: 900 };
    case Vocation.Paladin:
      return { health: 150, mana: 120, capacity: 800 };
    case Vocation.Sorcerer:
      return { health: 95, mana: 240, capacity: 700 };
    case Vocation.Druid:
      return { health: 105, mana: 220, capacity: 750 };
    default:
      return { health: 100, mana: 100, capacity: 800 };
  }
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}
