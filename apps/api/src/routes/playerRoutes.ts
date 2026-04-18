import { Router } from "express";
import { playerController } from "../controllers/playerController.js";

export const playerRoutes = Router();

playerRoutes.get("/", playerController.get);
playerRoutes.post("/bootstrap", playerController.bootstrap);
