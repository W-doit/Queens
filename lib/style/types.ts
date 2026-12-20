export const faceShapeIds = [
  "oval",
  "round",
  "square",
  "rectangle",
  "heart",
  "diamond",
  "triangle",
] as const;

export type FaceShapeId = (typeof faceShapeIds)[number];

export const seasonIds = [
  "light-spring",
  "warm-spring",
  "bright-spring",
  "light-summer",
  "cool-summer",
  "soft-summer",
  "soft-autumn",
  "warm-autumn",
  "deep-autumn",
  "deep-winter",
  "cool-winter",
  "bright-winter",
] as const;

export type SeasonId = (typeof seasonIds)[number];

export const bodyShapeIds = [
  "hourglass",
  "pear",
  "inverted",
  "rectangle",
  "apple",
] as const;

export type BodyShapeId = (typeof bodyShapeIds)[number];

export type FaceShape = {
  id: FaceShapeId;
  name: string;
  summary: string;
  signs: string[];
  hair: { intro: string; suits: string[]; avoid: string[] };
  glasses: { intro: string; suits: string[]; avoid: string[] };
  earrings: { intro: string; suits: string[]; avoid: string[] };
  makeup: { blush: string; contour: string; highlight: string };
};

export type Season = {
  id: SeasonId;
  name: string;
  family: string;
  undertone: "Cálida" | "Fría";
  summary: string;
  palette: { name: string; hex: string }[];
  metals: string;
  lipstick: string;
  eyeshadow: string;
  blush: string;
  avoid: string[];
};

export type BodyShape = {
  id: BodyShapeId;
  name: string;
  summary: string;
  necklines: string;
  waist: string;
  pants: string;
  skirts: string;
  avoid: string[];
};

export type ColorimetryRecord = {
  contrast: "white" | "black" | "both";
  metal: "cold" | "warm" | "both";
  confirm: "cold" | "warm" | "both";
  undertone: "cold" | "warm" | "neutral";
  family: "spring" | "summer" | "autumn" | "winter";
  depth: "light" | "true" | "bright" | "soft" | "deep";
};

export type StyleProfile = {
  faceShape: FaceShapeId | null;
  season: SeasonId | null;
  bodyShape: BodyShapeId | null;
  skinAgrees: boolean | null;
  colorimetry: ColorimetryRecord | null;
};
