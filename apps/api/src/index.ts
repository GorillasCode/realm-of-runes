import cors from "cors";
import express from "express";
import { connectDb } from "./lib/db.js";
import { env } from "./config/env.js";
import { apiRouter } from "./routes/index.js";
import { AppError } from "./lib/errors.js";

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api", apiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
);

await connectDb();

app.listen(env.port, () => {
  console.log(`LootLab API listening on http://localhost:${env.port}`);
});
