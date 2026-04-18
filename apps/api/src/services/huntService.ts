import { huntToDTO } from "../lib/dto.js";
import { huntRepository } from "../repositories/huntRepository.js";
import type { HuntAreaDTO } from "@lootlab/shared";

export const huntService = {
  async list(): Promise<HuntAreaDTO[]> {
    const hunts = await huntRepository.findAll();
    return hunts.map((h) => huntToDTO(h));
  },
};
