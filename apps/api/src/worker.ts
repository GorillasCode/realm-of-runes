import { createExplorationWorker } from "./workers/explorationWorker.js";
import { connectDb } from "./lib/db.js";

await connectDb();
const worker = createExplorationWorker();

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed`, err);
});

console.log("LootLab exploration worker started");
