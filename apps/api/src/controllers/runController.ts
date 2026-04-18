import type { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/errors.js";
import { playerService } from "../services/playerService.js";
import { runService } from "../services/runService.js";

export const runController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const playerId = await playerService.requirePlayerId();
      const runs = await runService.list(playerId);
      res.json(runs);
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const playerId = await playerService.requirePlayerId();
      const run = await runService.create(playerId, req.body);
      res.status(201).json(run);
    } catch (e) {
      next(e);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const playerId = await playerService.requirePlayerId();
      const id = String(req.params.id ?? "");
      const run = await runService.getById(id, playerId);
      if (!run) {
        throw new AppError(404, "Run not found");
      }
      res.json(run);
    } catch (e) {
      next(e);
    }
  },

  async claim(req: Request, res: Response, next: NextFunction) {
    try {
      const playerId = await playerService.requirePlayerId();
      const id = String(req.params.id ?? "");
      const run = await runService.claim(id, playerId);
      res.json(run);
    } catch (e) {
      next(e);
    }
  },
};
