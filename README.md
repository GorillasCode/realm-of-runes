# LootLab MVP

Async idle exploration prototype: pick a hunt, wait (scaled real time), then claim XP, gold, and loot.

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io) 9+
- MongoDB and Redis running locally (or remote URIs), **or** Docker (see below)

## Docker Compose

**Infrastructure only** (MongoDB + Redis on default ports—use with `pnpm dev` on the host):

```bash
pnpm docker:up
# or: docker compose up -d
```

**Full stack** (API + worker + nginx static web on port **8080**):

```bash
pnpm docker:full
```

Then seed the database (requires the API image built—`docker:full` does this):

```bash
pnpm docker:seed
```

- Web UI: [http://localhost:8080](http://localhost:8080) (proxies `/api` to the API container)
- API direct: [http://localhost:3001](http://localhost:3001) (optional; CORS enabled)

Stop everything: `pnpm docker:down`.

Dockerfiles live under [`docker/`](./docker/). See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md#docker) for more detail.

## Setup

```bash
cp .env.example .env
# Edit .env if needed (Mongo, Redis, TIME_SCALE, VITE_API_URL)

pnpm install
pnpm --filter @lootlab/shared build
pnpm db:seed
```

After seeding, the demo player exists and the web app **skips** the character screen. With an empty database, the UI shows **Create character** (name + vocation) before the dashboard.

## Run (development)

Requires **three** processes (API, worker, web). From the repo root:

```bash
pnpm dev
```

- API: `http://localhost:3001` (configurable via `PORT`)
- Web: `http://localhost:5173`
- Worker: BullMQ consumer (same Redis as API)

Ensure Redis and MongoDB are up before starting.

### Scripts

| Command        | Description                                      |
|----------------|--------------------------------------------------|
| `pnpm dev`     | API + worker + Vite concurrently                 |
| `pnpm build`   | Build `shared`, `api`, `web`                     |
| `pnpm typecheck` | Typecheck all packages                       |
| `pnpm db:seed` | Seed hunt areas + demo player (if missing)       |
| `pnpm docker:up` | Start Mongo + Redis (`docker compose up -d`) |
| `pnpm docker:full` | Build & start full stack (`--profile full`) |
| `pnpm docker:seed` | Run DB seed in Docker (`--profile seed`)   |
| `pnpm docker:down` | Stop compose stack                         |

## Environment

See [`.env.example`](./.env.example). Key variables:

- `MONGODB_URI`, `REDIS_URL`, `PORT`, `TIME_SCALE`, `DEMO_PLAYER_NAME`
- `VITE_API_URL` — browser → API base URL (`http://localhost:3001` for local Vite). Leave empty for same-origin `/api` (Docker web image).

## Simulation (short)

1. **Power ratio** \(r = \text{level} / \text{recommendedLevel}\), clamped (~0.35–1.5).
2. **Hourly XP/gold** interpolated between each hunt’s `xpRange` / `goldRange` based on \(r\).
3. Multiply by **strategy** (XP / loot / risk) and small **vocation** XP flavor.
4. **Death**: compound probability over the whole run from `riskModifier`, strategy, and \(r\). On death, halve XP/gold and reduce some loot.
5. **Loot**: weighted rolls from the hunt `lootTable` with quantity influenced by difficulty and duration.
6. **Summary string** + optional **notable event** for flavor.

Full loop and design notes: [docs/GAME_LOOP.md](./docs/GAME_LOOP.md).

## Docs

- [MVP overview](./docs/MVP_OVERVIEW.md)
- [Game loop & balance](./docs/GAME_LOOP.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Next steps](./docs/NEXT_STEPS.md)

## Folder tree (high level)

```
.
├── apps/
│   ├── api/                 Express + Mongoose + BullMQ worker
│   └── web/                 Vite + React + Tailwind + UI primitives
├── packages/
│   └── shared/              Shared TypeScript types & enums
├── docker/                  Dockerfiles + nginx config for compose
├── docs/                    Product & architecture markdown
├── docker-compose.yml
├── pnpm-workspace.yaml
├── package.json
└── .env.example
```

## Done vs remaining

**Done (MVP):** monorepo, shared types, models, seed data, simulation, delayed jobs + worker, REST API, React UI (dashboard, hunts, start run, history + claim), documentation.

**Not in scope yet:** real auth, multiplayer, payments, websockets, equipment/marketplace/guilds/OT integrations (see [NEXT_STEPS.md](./docs/NEXT_STEPS.md)).
