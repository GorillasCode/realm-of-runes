# LootLab — MVP overview

## What it is

LootLab is an **asynchronous idle exploration** product: you pick a hunt, a duration, and a strategy, then a background job finishes the run later. You return to **claim XP, gold, and loot**—no real-time combat or websockets in this phase.

## What this MVP includes

- Single demo player flow (no accounts): bootstrap + one character with vocation, level, stats, inventory.
- Three hunt areas (Orc Camp, Dragon Lair, Demon Cave) with difficulty, recommended level, XP/gold bands, loot tables, and risk.
- Strategies **Safe / Balanced / Aggressive** affecting rewards and death chance.
- Runs of **1, 4, or 8** game-hours, resolved by **BullMQ** after a scaled delay (`TIME_SCALE` for accelerated dev).
- **Claim** step applies results to the player and preserves full run history.
- React dashboard: player card, hunts, start-run flow, history with detail modal.

## Intentionally excluded

- Multiplayer, guilds, chat.
- Payments and monetization.
- Real authentication (JWT, OAuth, etc.).
- Real-time updates (WebSockets / SSE)—the UI **polls** while a run is active.
- Equipment depth, marketplace, leaderboards, OT server integrations (see [NEXT_STEPS.md](./NEXT_STEPS.md)).
