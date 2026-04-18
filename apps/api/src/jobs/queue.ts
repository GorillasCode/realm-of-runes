import { Queue } from "bullmq";
import { getRedisConnection } from "../lib/redis.js";
import { QUEUE_NAME } from "../config/env.js";

let queue: Queue | null = null;

export function getRunQueue(): Queue {
  if (!queue) {
    queue = new Queue(QUEUE_NAME, {
      connection: getRedisConnection(),
    });
  }
  return queue;
}

export interface CompleteRunJobData {
  runId: string;
}
