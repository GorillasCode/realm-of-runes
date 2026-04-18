import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import {
  ItemRarity,
  Vocation,
  type InventoryStack,
  type PlayerStats,
} from "@lootlab/shared";

const statsSchema = new Schema<PlayerStats>(
  {
    health: { type: Number, required: true },
    mana: { type: Number, required: true },
    capacity: { type: Number, required: true },
  },
  { _id: false }
);

const inventorySchema = new Schema<InventoryStack>(
  {
    itemId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    rarity: {
      type: String,
      enum: Object.values(ItemRarity),
    },
  },
  { _id: false }
);

const playerSchema = new Schema(
  {
    name: { type: String, required: true },
    vocation: {
      type: String,
      enum: Object.values(Vocation),
      required: true,
    },
    level: { type: Number, required: true, min: 1 },
    xp: { type: Number, required: true, min: 0 },
    gold: { type: Number, required: true, min: 0 },
    stats: { type: statsSchema, required: true },
    inventory: { type: [inventorySchema], default: [] },
  },
  { timestamps: true }
);

type PlayerRaw = InferSchemaType<typeof playerSchema>;
export type PlayerDocument = HydratedDocument<PlayerRaw>;

export const PlayerModel =
  mongoose.models.Player ??
  mongoose.model<PlayerRaw>("Player", playerSchema);
