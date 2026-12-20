import { type HaircutId } from "./haircuts";
import anchors from "@/public/haircuts/anchors.json";

export type HaircutPhoto = {
  src: string;
  width: number;
  height: number;
  hole: {
    cx: number;
    cy: number;
    w: number;
    hairline: number;
    chin: number;
  };
};

export const haircutPhotos = Object.fromEntries(
  Object.entries(anchors).map(([id, photo]) => [id, { ...photo, src: `${photo.src}?v=3` }])
) as Record<HaircutId, HaircutPhoto>;
