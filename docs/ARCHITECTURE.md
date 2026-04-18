# Architecture

## Monorepo (pnpm)

| Path | Role |
|------|------|
| `apps/web` | Vite + React + TypeScript + Tailwind + shadcn-style UI |
| `apps/api` | Express REST API, Mongoose models, BullMQ producer |
| `packages/shared` | Shared enums and DTO-shaped types |
| `docs/` | Product and technical notes |

Workspace installs use `pnpm-workspace.yaml` (`apps/*`, `packages/*`).

## Backend responsibilities

- **HTTP**: Express routes → controllers → services → repositories → MongoDB.
- **Jobs**: On `POST /api/runs`, the API persists a `running` run and enqueues a BullMQ job with **delay** = \((durationHours × 3600 × 1000) / TIME\_SCALE\) ms.
- **Worker** (`apps/api` script `worker`): separate process consuming the same queue; loads player + hunt, runs `simulationService`, writes `result` and sets `completed`.

## BullMQ flow

```mermaid
sequenceDiagram
  participant Web
  participant API
  participant Redis
  participant Worker
  participant Mongo
  Web->>API: POST /api/runs
  API->>Mongo: insert run running
  API->>Redis: add delayed job jobId=runId
  Note over Redis: delay scaled by TIME_SCALE
  Worker->>Redis: job due
  Worker->>Mongo: load run, player, hunt
  Worker->>Worker: simulateExploration
  Worker->>Mongo: save result, completed
  Web->>API: POST /api/runs/:id/claim
  API->>Mongo: apply rewards, claimed
```

## Accelerated development mode

- **`TIME_SCALE=1`** — One game-hour equals one real hour (production-like).
- **`TIME_SCALE=60`** — One game-hour equals one real minute (default in `.env.example` for local demos).

`endsAt` on the run is computed with the same scale so the UI countdown matches job scheduling.

## Docker

[`docker-compose.yml`](../docker-compose.yml) defines:

| Service | Default | Profile | Notes |
|---------|---------|---------|--------|
| `mongo` | `27017:27017` | *(always)* | Volume `lootlab_mongo` |
| `redis` | `6379:6379` | *(always)* | — |
| `api` | `3001:3001` | `full` | Built from [`docker/Dockerfile.api`](../docker/Dockerfile.api) |
| `worker` | — | `full` | Same image as `api`, runs `worker.js` |
| `web` | `8080:80` | `full` | [`docker/Dockerfile.web`](../docker/Dockerfile.web) + nginx proxy `/api` → `api:3001` |
| `seed` | one-shot | `seed` | `node apps/api/dist/seed/run-seed.js` |

- **Dev on host:** `docker compose up -d` then `pnpm dev` with `MONGODB_URI=mongodb://localhost:27017/lootlab` (matches [`.env.example`](../.env.example)).
- **All in Docker:** `docker compose --profile full up -d --build`, then `docker compose --profile seed run --rm seed`.

## Environment

See root [`.env.example`](../.env.example). Minimum: `MONGODB_URI`, `REDIS_URL`, optional `TIME_SCALE`, `VITE_API_URL` for the web app.

## Frontend

- `VITE_API_URL` points at the API origin (CORS is permissive in MVP).
- While any run is `running`, the runs hook **polls every 15s** to pick up completion without websockets.
