import { Router } from "express";
import { huntRoutes } from "./huntRoutes.js";
import { playerRoutes } from "./playerRoutes.js";
import { runRoutes } from "./runRoutes.js";
import { tibiawikiRoutes } from "./tibiawikiRoutes.js";

export const apiRouter = Router();

apiRouter.use("/player", playerRoutes);
apiRouter.use("/hunts", huntRoutes);
apiRouter.use("/runs", runRoutes);
apiRouter.use("/tibiawiki", tibiawikiRoutes);
