# Core game loop

## Player journey

1. **Prepare** — Ensure a player exists (`GET /api/player` or `POST /api/player/bootstrap`).
2. **Scout** — Browse hunt areas (difficulty, recommended level, loot preview).
3. **Deploy** — `POST /api/runs` with `huntAreaId`, `durationHours` (1 | 4 | 8), and `strategy`.
4. **Wait** — Run stays `running` until the BullMQ delayed job fires (wall-clock time divided by `TIME_SCALE` in development).
5. **Resolve** — Worker runs the **simulation**, sets `status: completed`, and stores a **result snapshot**.
6. **Claim** — `POST /api/runs/:id/claim` applies XP (with level-ups), gold, and merged inventory; run becomes `claimed`.

Only **one `running` run** per player is allowed in the MVP.

## Strategies and risk

| Strategy    | XP modifier | Loot modifier | Risk multiplier |
|------------|-------------|---------------|-----------------|
| Safe       | ×0.85       | ×0.9          | ×0.6            |
| Balanced   | ×1          | ×1            | ×1              |
| Aggressive | ×1.2        | ×1.15         | ×1.5            |

**Death** is a single compound roll over the whole trip (not per-minute simulation):

- Per-hour baseline probability scales with the hunt’s `riskModifier`, the strategy risk multiplier, and how your **level** compares to the hunt’s **recommended level** (weaker characters face higher pressure).
- If death triggers: **XP and gold are halved**, and part of rolled loot may be reduced.

**Vocation** applies a small XP flavor multiplier (e.g. Sorcerer slightly higher) for a believable RPG feel without balance complexity.

## Notable events

A small random chance adds a **flavor line** per hunt (lore-style text). It does not change mechanics in the MVP.

## Randomness

Outcomes use `Math.random()` (non-deterministic). For replayable tests later, a seeded RNG could be added without changing the rest of the pipeline.
