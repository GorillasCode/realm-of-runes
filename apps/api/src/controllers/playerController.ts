import type { Request, Response, NextFunction } from "express";
import { playerService } from "../services/playerService.js";

export const playerController = {
  async get(_req: Request, res: Response, next: NextFunction) {
    try {
      const p = await playerService.getCurrentPlayer();
      if (!p) {
        res.status(404).json({ error: "No player yet" });
        return;
      }
      res.json(p);
    } catch (e) {
      next(e);
    }
  },

  async bootstrap(req: Request, res: Response, next: NextFunction) {
    try {
      const p = await playerService.bootstrap(req.body ?? {});
      res.json(p);
    } catch (e) {
      next(e);
    }
  },
};
