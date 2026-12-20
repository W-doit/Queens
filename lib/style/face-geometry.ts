import { type FaceShapeId } from "./types";

export type Landmark = { x: number; y: number };

export type FaceRatios = {
  lengthToWidth: number;
  jawToCheek: number;
  foreheadToCheek: number;
  jawToForehead: number;
};

export function distance(a: Landmark, b: Landmark) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** MediaPipe face mesh indexes used for the outline, in pixel space. */
export function ratiosFromLandmarks(
  landmarks: Landmark[],
  width: number,
  height: number
): FaceRatios | null {
  const need = [10, 152, 103, 332, 93, 323, 172, 397];
  if (need.some((index) => !landmarks[index])) return null;

  const pt = (index: number) => ({
    x: landmarks[index].x * width,
    y: landmarks[index].y * height,
  });

  const length = distance(pt(10), pt(152));
  const cheek = distance(pt(93), pt(323));
  const forehead = distance(pt(103), pt(332));
  const jaw = distance(pt(172), pt(397));
  if (cheek < 1 || forehead < 1) return null;

  return {
    lengthToWidth: length / cheek,
    jawToCheek: jaw / cheek,
    foreheadToCheek: forehead / cheek,
    jawToForehead: jaw / forehead,
  };
}

export function classifyFace(ratios: FaceRatios): FaceShapeId {
  const { lengthToWidth: length, jawToCheek: jaw, foreheadToCheek: forehead, jawToForehead } =
    ratios;

  if (forehead < 0.86 && jaw < 0.86 && length >= 1.15) return "diamond";
  if (jawToForehead < 0.8 && forehead >= 0.9) return "heart";
  if (jawToForehead > 1.08 && jaw >= 0.9) return "triangle";
  if (length >= 1.52) return "rectangle";
  if (length < 1.36 && jaw > 0.9 && forehead > 0.9 && jawToForehead > 0.92) return "square";
  if (length < 1.33 && jaw > 0.86) return "round";
  return "oval";
}

export function faceIsCentered(landmarks: Landmark[]) {
  const nose = landmarks[1];
  const left = landmarks[234];
  const right = landmarks[454];
  if (!nose || !left || !right) return false;
  const faceWidth = Math.abs(right.x - left.x);
  const centeredX = nose.x > 0.38 && nose.x < 0.62;
  const centeredY = nose.y > 0.34 && nose.y < 0.66;
  const sized = faceWidth > 0.22 && faceWidth < 0.72;
  return centeredX && centeredY && sized;
}
