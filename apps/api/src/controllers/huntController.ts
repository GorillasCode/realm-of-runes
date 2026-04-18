import type { Request, Response, NextFunction } from "express";
import { huntService } from "../services/huntService.js";

export const huntController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const hunts = await huntService.list();
      res.json(hunts);
    } catch (e) {
      next(e);
    }
  },
};
