import { classifyBody } from "../lib/style/bodies";
import { resolveSeason, type ColorAnswers } from "../lib/style/color";
import { classifyFace, type FaceRatios } from "../lib/style/face-geometry";

const base = {
  veins: "warm",
  sun: "golden",
  hair: "golden-medium",
  eyes: "warm",
  contrast: "medium",
  metal: "gold",
  drape: "spring",
  depth: "true",
} as const;

function answers(partial: Partial<ColorAnswers>): ColorAnswers {
  return { ...base, ...partial };
}

const seasons: Array<[string, Partial<ColorAnswers>]> = [
  ["light-spring", { hair: "golden-light", contrast: "low", depth: "light" }],
  ["warm-spring", { depth: "true" }],
  ["bright-spring", { hair: "golden-light", contrast: "high", depth: "bright" }],
  ["light-summer", { veins: "cool", sun: "burn", hair: "ash-light", eyes: "cool", contrast: "low", metal: "silver", drape: "summer", depth: "light" }],
  ["cool-summer", { veins: "cool", sun: "mixed", hair: "ash-medium", eyes: "cool", metal: "silver", drape: "summer", depth: "true" }],
  ["soft-summer", { veins: "cool", sun: "burn", hair: "ash-medium", eyes: "soft", contrast: "low", metal: "silver", drape: "summer", depth: "soft" }],
  ["soft-autumn", { eyes: "soft", contrast: "low", drape: "autumn", depth: "soft" }],
  ["warm-autumn", { drape: "autumn", depth: "true" }],
  ["deep-autumn", { hair: "dark-warm", eyes: "dark", contrast: "high", drape: "autumn", depth: "deep" }],
  ["deep-winter", { veins: "cool", sun: "burn", hair: "dark-cool", eyes: "dark", contrast: "high", metal: "silver", drape: "winter", depth: "deep" }],
  ["cool-winter", { veins: "cool", sun: "burn", hair: "dark-cool", eyes: "cool", contrast: "high", metal: "silver", drape: "winter", depth: "true" }],
  ["bright-winter", { veins: "cool", sun: "burn", hair: "dark-cool", eyes: "cool", contrast: "high", metal: "silver", drape: "winter", depth: "bright" }],
];

let failed = 0;
for (const [expect, partial] of seasons) {
  const reading = resolveSeason(answers(partial));
  if (reading.id !== expect) {
    failed += 1;
    console.error("season", expect, "got", reading.id);
  }
}

const bodies: Array<[string, number, number, number]> = [
  ["hourglass", 90, 70, 92],
  ["pear", 88, 72, 104],
  ["inverted", 102, 80, 88],
  ["rectangle", 90, 84, 92],
  ["apple", 100, 98, 96],
];

for (const [expect, bust, waist, hips] of bodies) {
  const got = classifyBody(bust, waist, hips);
  if (got !== expect) {
    failed += 1;
    console.error("body", expect, "got", got);
  }
}

const faces: Array<[string, FaceRatios]> = [
  ["diamond", { lengthToWidth: 1.3, jawToCheek: 0.75, foreheadToCheek: 0.78, jawToForehead: 0.96 }],
  ["heart", { lengthToWidth: 1.35, jawToCheek: 0.7, foreheadToCheek: 0.95, jawToForehead: 0.74 }],
  ["triangle", { lengthToWidth: 1.3, jawToCheek: 0.98, foreheadToCheek: 0.8, jawToForehead: 1.2 }],
  ["rectangle", { lengthToWidth: 1.6, jawToCheek: 0.9, foreheadToCheek: 0.92, jawToForehead: 0.98 }],
  ["square", { lengthToWidth: 1.2, jawToCheek: 0.95, foreheadToCheek: 0.95, jawToForehead: 1 }],
  ["round", { lengthToWidth: 1.2, jawToCheek: 0.88, foreheadToCheek: 0.86, jawToForehead: 1.02 }],
  ["oval", { lengthToWidth: 1.42, jawToCheek: 0.84, foreheadToCheek: 0.9, jawToForehead: 0.93 }],
];

for (const [expect, ratios] of faces) {
  const got = classifyFace(ratios);
  if (got !== expect) {
    failed += 1;
    console.error("face", expect, "got", got);
  }
}

if (failed > 0) {
  console.error(`${failed} checks failed`);
  process.exit(1);
}
console.log("style checks ok");
