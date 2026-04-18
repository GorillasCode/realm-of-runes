import { Worker } from "bullmq";
import { RunStatus } from "@lootlab/shared";
import { connectDb } from "../lib/db.js";
import { getRedisConnection } from "../lib/redis.js";
import { QUEUE_NAME } from "../config/env.js";
import type { CompleteRunJobData } from "../jobs/queue.js";
import { ExplorationRunModel } from "../models/ExplorationRun.js";
import { HuntAreaModel } from "../models/HuntArea.js";
import { PlayerModel } from "../models/Player.js";
import { simulateExploration } from "../services/simulationService.js";

export function createExplorationWorker(): Worker<CompleteRunJobData> {
  return new Worker<CompleteRunJobData>(
    QUEUE_NAME,
    async (job) => {
      const { runId } = job.data;
      await connectDb();

      const run = await ExplorationRunModel.findById(runId);
      if (!run) {
        console.warn(`Run ${runId} not found`);
        return;
      }
      if (run.status !== RunStatus.Running) {
        return;
      }
      if (run.result) {
        return;
      }

      const [player, hunt] = await Promise.all([
        PlayerModel.findById(run.playerId),
        HuntAreaModel.findById(run.huntAreaId),
      ]);
      if (!player || !hunt) {
        console.error(`Missing player or hunt for run ${runId}`);
        return;
      }

      const result = simulateExploration({
        vocation: player.vocation,
        level: player.level,
        strategy: run.strategy,
        durationHours: run.durationHours,
        hunt: {
          name: hunt.name,
          slug: hunt.slug,
          difficulty: hunt.difficulty,
          recommendedLevel: hunt.recommendedLevel,
          xpRange: hunt.xpRange,
          goldRange: hunt.goldRange,
          lootTable: hunt.lootTable,
          riskModifier: hunt.riskModifier,
        },
      });

      run.result = result;
      run.completedAt = new Date();
      run.status = RunStatus.Completed;
      await run.save();
    },
    { connection: getRedisConnection() }
  );
}
