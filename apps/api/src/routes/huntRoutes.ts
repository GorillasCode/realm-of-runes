import { Router } from "express";
import { huntController } from "../controllers/huntController.js";

export const huntRoutes = Router();

huntRoutes.get("/", huntController.list);
