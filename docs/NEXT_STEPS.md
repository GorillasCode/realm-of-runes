# Next steps (post-MVP)

## Gameplay depth

- **Equipment** — weapon/armor slots modifying XP/gold bands and death mitigation.
- **Skills / vocations** — distinct simulation curves beyond a small XP multiplier.
- **Consumables** — one-shot buffs for a single run.
- **Quests / events** — structured narratives branching off the result object.

## Social and competition

- **Guilds** — shared objectives or passive bonuses.
- **Leaderboards** — weekly XP, gold, or rare drops (requires auth and anti-cheat thinking).

## Economy

- **Marketplace** — list `itemsFound` for gold or trade between players.
- **Sink mechanics** — repairs, travel tax, stash upgrades.

## Platform

- **Real authentication** — sessions or JWT, multiple characters per account.
- **Admin tools** — tune hunt tables, ban abuse, inspect runs.

## OT / Tibia ecosystem

- **Open Tibia integrations** — import monster/loot definitions from server datapacks; export “hunt analytics” for server owners as a SaaS angle.
- **Webhook notifications** — Discord/email when a long run completes.

## Technical

- **Seeded RNG** for auditable outcomes.
- **Idempotency keys** on create-run if clients retry.
- **Separate worker deployment** at scale (same code, more replicas).
