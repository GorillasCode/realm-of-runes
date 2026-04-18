import { Vocation } from "@lootlab/shared";
import { connectDb, disconnectDb } from "../lib/db.js";
import { HuntAreaModel } from "../models/HuntArea.js";
import { PlayerModel } from "../models/Player.js";
import { env } from "../config/env.js";
import { defaultStatsForVocation } from "@lootlab/shared";
import { huntSeedDocs } from "./hunt-data.js";

async function seed(): Promise<void> {
  await connectDb();

  for (const doc of huntSeedDocs) {
    await HuntAreaModel.findOneAndUpdate(
      { slug: doc.slug },
      { $set: doc },
      { upsert: true, new: true }
    );
  }

  const existing = await PlayerModel.findOne({ name: env.demoPlayerName });
  if (!existing) {
    const vocation = Vocation.Paladin;
    await PlayerModel.create({
      name: env.demoPlayerName,
      vocation,
      level: 8,
      xp: 0,
      gold: 500,
      stats: defaultStatsForVocation(vocation),
      inventory: [],
    });
  }

  console.log("Seed complete: hunts + demo player (if missing).");
  await disconnectDb();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
