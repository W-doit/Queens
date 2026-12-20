import { z } from "zod";
import { bodyShapeIds, faceShapeIds, seasonIds } from "./style/types";

export const profileSchema = z.object({
  faceShape: z.enum(faceShapeIds).nullable(),
  season: z.enum(seasonIds).nullable(),
  bodyShape: z.enum(bodyShapeIds).nullable(),
  skinAgrees: z.boolean().nullable(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
