import type { Types } from "mongoose";
import type { LootTableEntry } from "@lootlab/shared";
import { HuntAreaModel } from "../models/HuntArea.js";

export interface HuntAreaLean {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  difficulty: number;
  recommendedLevel: number;
  monsters: string[];
  xpRange: { min: number; max: number };
  goldRange: { min: number; max: number };
  lootTable: LootTableEntry[];
  riskModifier: number;
}

export const huntRepository = {
  async findAll(): Promise<HuntAreaLean[]> {
    return HuntAreaModel.find().sort({ difficulty: 1 }).lean<HuntAreaLean[]>();
  },

  async findById(id: string): Promise<HuntAreaLean | null> {
    return HuntAreaModel.findById(id).lean<HuntAreaLean | null>();
  },
};
