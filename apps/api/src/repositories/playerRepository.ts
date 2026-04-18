import type { ClientSession } from "mongoose";
import type { Vocation } from "@lootlab/shared";
import type { PlayerStats } from "@lootlab/shared";
import { PlayerModel, type PlayerDocument } from "../models/Player.js";

export const playerRepository = {
  async findById(id: string): Promise<PlayerDocument | null> {
    return PlayerModel.findById(id);
  },

  async findFirst(): Promise<PlayerDocument | null> {
    return PlayerModel.findOne().sort({ createdAt: 1 });
  },

  async create(data: {
    name: string;
    vocation: Vocation;
    level: number;
    xp: number;
    gold: number;
    stats: PlayerStats;
  }): Promise<PlayerDocument> {
    return PlayerModel.create(data);
  },

  async save(
    player: PlayerDocument,
    session?: ClientSession
  ): Promise<PlayerDocument> {
    return player.save({ session });
  },
};
