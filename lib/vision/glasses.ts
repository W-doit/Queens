import { type FaceShapeId } from "@/lib/style/types";
import { type PixelPoint, eyePlacement } from "./landmarks";

export type GlassesStyleId =
  | "oval"
  | "rectangle"
  | "cateye"
  | "aviator"
  | "browline"
  | "round";

export type GlassesStyle = {
  id: GlassesStyleId;
  name: string;
  summary: string;
};

export const glassesStyles: GlassesStyle[] = [
  { id: "oval", name: "Ovaladas", summary: "Suaves, equilibran casi cualquier rostro." },
  { id: "rectangle", name: "Rectangulares", summary: "Dan estructura y alargan la mirada." },
  { id: "cateye", name: "Cat-eye", summary: "Suben la sien y marcan el pómulo." },
  { id: "aviator", name: "Aviador", summary: "Ligeras arriba, abiertas abajo." },
  { id: "browline", name: "Browline", summary: "Peso en la ceja, base fina." },
  { id: "round", name: "Redondas", summary: "Curvas claras que suavizan ángulos." },
];

export const glassesForFace: Record<FaceShapeId, GlassesStyleId[]> = {
  oval: ["oval", "rectangle", "cateye", "aviator"],
  round: ["rectangle", "cateye", "browline"],
  square: ["round", "oval", "cateye"],
  rectangle: ["round", "aviator", "oval"],
  heart: ["aviator", "oval", "round"],
  diamond: ["cateye", "oval", "browline"],
  triangle: ["cateye", "browline", "aviator"],
};

export function glassesSuits(face: FaceShapeId, id: GlassesStyleId) {
  return glassesForFace[face].includes(id);
}

export function isGlassesStyle(value: unknown): value is GlassesStyleId {
  return glassesStyles.some((style) => style.id === value);
}

export type GlassesPose = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
};

/** Centro óptico de cada lente en el dibujo 200×84. */
export const GLASSES_LENS_CY = 43;

export function poseGlasses(pixels: PixelPoint[]): GlassesPose {
  const eyes = eyePlacement(pixels);
  const width = eyes.eyeSpan * 1.58;
  const height = width * (84 / 200);
  const imageLeft = eyes.leftIris.x <= eyes.rightIris.x ? eyes.leftIris : eyes.rightIris;
  const imageRight = eyes.leftIris.x <= eyes.rightIris.x ? eyes.rightIris : eyes.leftIris;
  const angle = Math.atan2(imageRight.y - imageLeft.y, imageRight.x - imageLeft.x);
  return {
    x: eyes.center.x - width / 2,
    y: eyes.center.y - (GLASSES_LENS_CY / 84) * height,
    width,
    height,
    rotate: (angle * 180) / Math.PI,
  };
}

export type GlassesDesign = {
  leftOuter: string;
  leftInner: string;
  rightOuter: string;
  rightInner: string;
  bridge: string;
  extraBridge?: string;
  leftTemple: string;
  rightTemple: string;
  leftHinge: { x: number; y: number };
  rightHinge: { x: number; y: number };
  browLeft?: string;
  browRight?: string;
  thinRim?: boolean;
};

function circlePath(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
}

function ellipsePath(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
}

function roundRectPath(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `M${x + rr} ${y}`,
    `H${x + w - rr}`,
    `A${rr} ${rr} 0 0 1 ${x + w} ${y + rr}`,
    `V${y + h - rr}`,
    `A${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}`,
    `H${x + rr}`,
    `A${rr} ${rr} 0 0 1 ${x} ${y + h - rr}`,
    `V${y + rr}`,
    `A${rr} ${rr} 0 0 1 ${x + rr} ${y}`,
    "Z",
  ].join("");
}

const temples = {
  leftTemple: "M22 37.2C8 34.6-8 37.2-32 47.6L-29.4 53.2C-6 43.4 9 41.2 22 44.4Z",
  rightTemple: "M178 37.2C192 34.6 208 37.2 232 47.6L229.4 53.2C206 43.4 191 41.2 178 44.4Z",
};

/** Monturas en viewBox 0 0 200 84, con las varillas saliendo hacia las sienes. */
export function glassesDesign(style: GlassesStyleId): GlassesDesign {
  switch (style) {
    case "oval":
      return {
        leftOuter: ellipsePath(50, 43, 38, 22.5),
        leftInner: ellipsePath(50, 43, 30.6, 16.2),
        rightOuter: ellipsePath(150, 43, 38, 22.5),
        rightInner: ellipsePath(150, 43, 30.6, 16.2),
        bridge: "M86 40.5C94 33.5 106 33.5 114 40.5",
        ...temples,
        leftHinge: { x: 15.5, y: 40.5 },
        rightHinge: { x: 184.5, y: 40.5 },
      };
    case "rectangle":
      return {
        leftOuter: roundRectPath(13, 23, 74, 42, 8),
        leftInner: roundRectPath(20.5, 29.5, 59, 29, 5),
        rightOuter: roundRectPath(113, 23, 74, 42, 8),
        rightInner: roundRectPath(120.5, 29.5, 59, 29, 5),
        bridge: "M87 40.5H113",
        ...temples,
        leftHinge: { x: 14, y: 38 },
        rightHinge: { x: 186, y: 38 },
      };
    case "cateye":
      return {
        leftOuter:
          "M15 50C12 32 20 14 42 16C52 8 72 14 86 26C92 33 92 44 87 54C74 65 26 66 15 50Z",
        leftInner:
          "M23 49C21.5 35 28 22 44 23C53 17 68 22 78 31C82.5 36 82.5 44 79 51C70 58 31 59 23 49Z",
        rightOuter:
          "M185 50C188 32 180 14 158 16C148 8 128 14 114 26C108 33 108 44 113 54C126 65 174 66 185 50Z",
        rightInner:
          "M177 49C178.5 35 172 22 156 23C147 17 132 22 122 31C117.5 36 117.5 44 121 51C130 58 169 59 177 49Z",
        bridge: "M87 41H113",
        ...temples,
        leftHinge: { x: 16.5, y: 36 },
        rightHinge: { x: 183.5, y: 36 },
      };
    case "aviator":
      return {
        leftOuter:
          "M16 30C20 16 48 12 74 18C88 23 92 34 89 46C84 66 54 74 32 68C16 62 12 44 16 30Z",
        leftInner:
          "M23 32C26.5 21.5 49 18.5 70 23.5C80.5 27 83.5 35 81.5 44.5C77.5 60 53 66.5 36 62C24.5 58 20 45 23 32Z",
        rightOuter:
          "M184 30C180 16 152 12 126 18C112 23 108 34 111 46C116 66 146 74 168 68C184 62 188 44 184 30Z",
        rightInner:
          "M177 32C173.5 21.5 151 18.5 130 23.5C119.5 27 116.5 35 118.5 44.5C122.5 60 147 66.5 164 62C175.5 58 180 45 177 32Z",
        bridge: "M88 36.5C96 30 104 30 112 36.5",
        extraBridge: "M88 43.5C96 38.5 104 38.5 112 43.5",
        ...temples,
        leftHinge: { x: 18.5, y: 32 },
        rightHinge: { x: 181.5, y: 32 },
        thinRim: true,
      };
    case "browline":
      return {
        leftOuter: "M16 34C17 56 40 64 68 58C84 54 88 44 88 34",
        leftInner: "M21 35.5C22.5 52 41 58 65 53.5C78 50.5 82.5 43 82.5 35.5",
        rightOuter: "M184 34C183 56 160 64 132 58C116 54 112 44 112 34",
        rightInner: "M179 35.5C177.5 52 159 58 135 53.5C122 50.5 117.5 43 117.5 35.5",
        bridge: "M88 36H112",
        browLeft: "M14 27.5H90V36.5H18.5C15.5 36.5 14 34.5 14 31.5Z",
        browRight: "M186 27.5H110V36.5H181.5C184.5 36.5 186 34.5 186 31.5Z",
        ...temples,
        leftHinge: { x: 15, y: 32 },
        rightHinge: { x: 185, y: 32 },
      };
    case "round":
    default:
      return {
        leftOuter: circlePath(50, 43, 30.5),
        leftInner: circlePath(50, 43, 23.2),
        rightOuter: circlePath(150, 43, 30.5),
        rightInner: circlePath(150, 43, 23.2),
        bridge: "M79 42C90 34.5 110 34.5 121 42",
        ...temples,
        leftHinge: { x: 21.5, y: 40 },
        rightHinge: { x: 178.5, y: 40 },
      };
  }
}
