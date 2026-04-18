import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { ItemRarity, type LootTableEntry } from "@lootlab/shared";

const lootEntrySchema = new Schema<LootTableEntry>(
  {
    itemId: { type: String, required: true },
    name: { type: String, required: true },
    weight: { type: Number, required: true, min: 0 },
    rarity: { type: String, enum: Object.values(ItemRarity), required: true },
  },
  { _id: false }
);

const huntAreaSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    difficulty: { type: Number, required: true, min: 1 },
    recommendedLevel: { type: Number, required: true, min: 1 },
    monsters: { type: [String], required: true },
    xpRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    goldRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    lootTable: { type: [lootEntrySchema], required: true },
    riskModifier: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

type HuntAreaRaw = InferSchemaType<typeof huntAreaSchema>;
export type HuntAreaDocument = HydratedDocument<HuntAreaRaw>;

export const HuntAreaModel =
  mongoose.models.HuntArea ??
  mongoose.model<HuntAreaRaw>("HuntArea", huntAreaSchema);
