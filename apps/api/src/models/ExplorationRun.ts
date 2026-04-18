import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import {
  ExplorationStrategy,
  ItemRarity,
  RunStatus,
  type InventoryStack,
  type RunResult,
} from "@lootlab/shared";

const inventoryStackSchema = new Schema<InventoryStack>(
  {
    itemId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    rarity: { type: String, enum: Object.values(ItemRarity) },
  },
  { _id: false }
);

const resultSchema = new Schema<RunResult>(
  {
    xpGained: { type: Number, required: true },
    goldGained: { type: Number, required: true },
    itemsFound: { type: [inventoryStackSchema], default: [] },
    deathsOccurred: { type: Number, required: true },
    deathOccurred: { type: Boolean, required: true },
    summary: { type: String, required: true },
    notableEvent: { type: String },
  },
  { _id: false }
);

const explorationRunSchema = new Schema(
  {
    playerId: {
      type: Schema.Types.ObjectId,
      ref: "Player",
      required: true,
      index: true,
    },
    huntAreaId: {
      type: Schema.Types.ObjectId,
      ref: "HuntArea",
      required: true,
    },
    strategy: {
      type: String,
      enum: Object.values(ExplorationStrategy),
      required: true,
    },
    durationHours: { type: Number, required: true, enum: [1, 4, 8] },
    status: {
      type: String,
      enum: Object.values(RunStatus),
      required: true,
      index: true,
    },
    startedAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    completedAt: { type: Date },
    claimedAt: { type: Date },
    result: { type: resultSchema },
  },
  { timestamps: true }
);

type ExplorationRunRaw = InferSchemaType<typeof explorationRunSchema>;
export type ExplorationRunDocument = HydratedDocument<ExplorationRunRaw>;

export const ExplorationRunModel =
  mongoose.models.ExplorationRun ??
  mongoose.model<ExplorationRunRaw>("ExplorationRun", explorationRunSchema);
