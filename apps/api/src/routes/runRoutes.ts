import { Router } from "express";
import { runController } from "../controllers/runController.js";

export const runRoutes = Router();

runRoutes.get("/", runController.list);
runRoutes.post("/", runController.create);
runRoutes.get("/:id", runController.getById);
runRoutes.post("/:id/claim", runController.claim);
