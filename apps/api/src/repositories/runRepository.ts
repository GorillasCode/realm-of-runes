import type { ExplorationStrategy, RunStatus } from "@lootlab/shared";
import { RunStatus as RunStatusEnum } from "@lootlab/shared";
import {
  ExplorationRunModel,
  type ExplorationRunDocument,
} from "../models/ExplorationRun.js";

export const runRepository = {
  async findById(id: string): Promise<ExplorationRunDocument | null> {
    return ExplorationRunModel.findById(id);
  },

  async listForPlayer(playerId: string): Promise<ExplorationRunDocument[]> {
    return ExplorationRunModel.find({ playerId })
      .sort({ startedAt: -1 })
      .populate("huntAreaId");
  },

  async findByIdForPlayer(
    id: string,
    playerId: string
  ): Promise<ExplorationRunDocument | null> {
    return ExplorationRunModel.findOne({ _id: id, playerId }).populate(
      "huntAreaId"
    );
  },

  async hasActiveRun(playerId: string): Promise<boolean> {
    const n = await ExplorationRunModel.countDocuments({
      playerId,
      status: RunStatusEnum.Running,
    });
    return n > 0;
  },

  async create(data: {
    playerId: string;
    huntAreaId: string;
    strategy: ExplorationStrategy;
    durationHours: number;
    status: RunStatus;
    startedAt: Date;
    endsAt: Date;
  }): Promise<ExplorationRunDocument> {
    return ExplorationRunModel.create(data);
  },
};
