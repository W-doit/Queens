import { bodyShapes } from "./bodies";
import { faceShapes } from "./faces";
import { seasons } from "./seasons";
import {
  bodyShapeIds,
  faceShapeIds,
  seasonIds,
  type BodyShapeId,
  type FaceShapeId,
  type SeasonId,
  type StyleProfile,
} from "./types";

export function isFaceShape(value: unknown): value is FaceShapeId {
  return typeof value === "string" && (faceShapeIds as readonly string[]).includes(value);
}

export function isSeason(value: unknown): value is SeasonId {
  return typeof value === "string" && (seasonIds as readonly string[]).includes(value);
}

export function isBodyShape(value: unknown): value is BodyShapeId {
  return typeof value === "string" && (bodyShapeIds as readonly string[]).includes(value);
}

export function buildSheet(profile: StyleProfile) {
  return {
    face: isFaceShape(profile.faceShape) ? faceShapes[profile.faceShape] : null,
    season: isSeason(profile.season) ? seasons[profile.season] : null,
    body: isBodyShape(profile.bodyShape) ? bodyShapes[profile.bodyShape] : null,
  };
}

export { bodyShapes, faceShapes, seasons };
export * from "./types";
export { classifyBody } from "./bodies";
export { classifyFace, faceIsCentered, ratiosFromLandmarks } from "./face-geometry";
export { resolveSeason } from "./color";
export type { ColorAnswers, SeasonReading } from "./color";
