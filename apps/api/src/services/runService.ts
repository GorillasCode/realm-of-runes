import {
  ExplorationStrategy,
  RunStatus,
  xpForNextLevel,
  type CreateRunRequest,
  type ExplorationRunDTO,
  type InventoryStack,
} from "@lootlab/shared";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { runToDTO } from "../lib/dto.js";
import { AppError } from "../lib/errors.js";
import { getRunQueue } from "../jobs/queue.js";
import { huntRepository } from "../repositories/huntRepository.js";
import { runRepository } from "../repositories/runRepository.js";
import { ExplorationRunModel } from "../models/ExplorationRun.js";
import { PlayerModel } from "../models/Player.js";

const ALLOWED_DURATIONS = new Set([1, 4, 8]);

function assertStrategy(s: string): asserts s is ExplorationStrategy {
  if (!Object.values(ExplorationStrategy).includes(s as ExplorationStrategy)) {
    throw new AppError(400, "Invalid strategy");
  }
}

function mergeInventory(
  existing: InventoryStack[],
  found: InventoryStack[]
): InventoryStack[] {
  const map = new Map<string, InventoryStack>();
  for (const i of existing) {
    map.set(i.itemId, { ...i });
  }
  for (const i of found) {
    const cur = map.get(i.itemId);
    if (cur) cur.quantity += i.quantity;
    else map.set(i.itemId, { ...i });
  }
  return [...map.values()];
}

function applyXp(player: { level: number; xp: number }, gained: number): void {
  player.xp += gained;
  while (player.xp >= xpForNextLevel(player.level)) {
    player.xp -= xpForNextLevel(player.level);
    player.level += 1;
  }
}

export const runService = {
  async list(playerId: string): Promise<ExplorationRunDTO[]> {
    const runs = await runRepository.listForPlayer(playerId);
    return runs.map((r) => runToDTO(r));
  },

  async getById(
    runId: string,
    playerId: string
  ): Promise<ExplorationRunDTO | null> {
    const run = await runRepository.findByIdForPlayer(runId, playerId);
    return run ? runToDTO(run) : null;
  },

  async create(
    playerId: string,
    body: CreateRunRequest
  ): Promise<ExplorationRunDTO> {
    assertStrategy(body.strategy);
    if (!ALLOWED_DURATIONS.has(body.durationHours)) {
      throw new AppError(400, "durationHours must be 1, 4, or 8");
    }
    if (!mongoose.isValidObjectId(body.huntAreaId)) {
      throw new AppError(400, "Invalid huntAreaId");
    }

    const hunt = await huntRepository.findById(body.huntAreaId);
    if (!hunt) throw new AppError(404, "Hunt area not found");

    if (await runRepository.hasActiveRun(playerId)) {
      throw new AppError(
        400,
        "You already have an active exploration run. Wait for it to finish."
      );
    }

    const scaledMs = (body.durationHours * 3600 * 1000) / env.timeScale;
    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + scaledMs);

    const run = await runRepository.create({
      playerId,
      huntAreaId: body.huntAreaId,
      strategy: body.strategy,
      durationHours: body.durationHours,
      status: RunStatus.Running,
      startedAt,
      endsAt,
    });

    await getRunQueue().add(
      "complete",
      { runId: run._id.toString() },
      {
        delay: Math.max(0, Math.floor(scaledMs)),
        jobId: run._id.toString(),
        removeOnComplete: true,
      }
    );

    const populated = await ExplorationRunModel.findById(run._id).populate(
      "huntAreaId"
    );
    return runToDTO(populated!);
  },

  async claim(runId: string, playerId: string): Promise<ExplorationRunDTO> {
    if (!mongoose.isValidObjectId(runId)) {
      throw new AppError(400, "Invalid run id");
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const run = await ExplorationRunModel.findOne({
        _id: runId,
        playerId,
      }).session(session);
      if (!run) {
        throw new AppError(404, "Run not found");
      }
      if (run.status !== RunStatus.Completed) {
        throw new AppError(400, "Run is not ready to claim yet");
      }
      if (run.claimedAt) {
        throw new AppError(400, "Run already claimed");
      }
      if (!run.result) {
        throw new AppError(500, "Run has no result snapshot");
      }

      const player = await PlayerModel.findById(playerId).session(session);
      if (!player) {
        throw new AppError(404, "Player not found");
      }

      player.gold += run.result.goldGained;
      applyXp(player, run.result.xpGained);
      player.inventory = mergeInventory(
        player.inventory,
        run.result.itemsFound
      );

      run.status = RunStatus.Claimed;
      run.claimedAt = new Date();

      await player.save({ session });
      await run.save({ session });
      await session.commitTransaction();

      const populated = await ExplorationRunModel.findById(run._id).populate(
        "huntAreaId"
      );
      return runToDTO(populated!);
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  },
};
