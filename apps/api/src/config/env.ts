import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../");
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function num(v: string | undefined, fallback: number): number {
  if (v === undefined || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: num(process.env.PORT, 3001),
  mongodbUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/lootlab",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  /** 1 = real wall-clock duration; 60 = 1 game-hour per 1 real minute */
  timeScale: num(process.env.TIME_SCALE, 60),
  demoPlayerName: process.env.DEMO_PLAYER_NAME ?? "Aldric the Bold",
  /** Base URL for TibiaWikiApi proxy (no trailing slash). */
  tibiawikiApiBase:
    (process.env.TIBIAWIKI_API_BASE ?? "https://tibiawiki.dev").replace(
      /\/$/,
      ""
    ),
};

export const QUEUE_NAME = "complete-exploration-run";
