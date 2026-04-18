import {
  Vocation,
  defaultStatsForVocation,
  type BootstrapPlayerRequest,
} from "@lootlab/shared";
import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";
import { playerToDTO } from "../lib/dto.js";
import { playerRepository } from "../repositories/playerRepository.js";
import type { PlayerDTO } from "@lootlab/shared";

export const playerService = {
  async getCurrentPlayer(): Promise<PlayerDTO | null> {
    const p = await playerRepository.findFirst();
    return p ? playerToDTO(p) : null;
  },

  async bootstrap(body: BootstrapPlayerRequest): Promise<PlayerDTO> {
    const name = (body.name?.trim() || env.demoPlayerName).slice(0, 48);
    const vocation =
      body.vocation && Object.values(Vocation).includes(body.vocation)
        ? body.vocation
        : Vocation.Paladin;
    let p = await playerRepository.findFirst();
    if (p) {
      if (body.name?.trim()) {
        p.name = name;
        await playerRepository.save(p);
      }
      return playerToDTO(p);
    }
    const created = await playerRepository.create({
      name,
      vocation,
      level: 8,
      xp: 0,
      gold: 500,
      stats: defaultStatsForVocation(vocation),
    });
    return playerToDTO(created);
  },

  async requirePlayerId(): Promise<string> {
    const p = await playerRepository.findFirst();
    if (!p) throw new AppError(404, "No player — call POST /api/player/bootstrap first");
    return p._id.toString();
  },
};
