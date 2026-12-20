import { type FaceShapeId, faceShapeIds } from "@/lib/style/types";
import { FACE_OVAL, KEY, type PixelPoint, faceBounds } from "./landmarks";
import { classifyFace, ratiosFromLandmarks, type Landmark } from "@/lib/style/face-geometry";

const SAMPLES = 72;

/**
 * Proporciones de visagismo, ancho relativo al pómulo.
 * Óvalo: largo 1,35–1,50, frente ~0,92, mandíbula ~0,82, contorno de elipse.
 * Redondo: casi tan ancho como largo, mandíbula y frente cercanas al pómulo.
 * Cuadrado: frente y mandíbula casi iguales al pómulo, lados rectos y ángulo marcado.
 * Rectangular: mismas anchuras parejas, claramente más largo.
 * Corazón: frente la más ancha (~1,00–1,08) y mandíbula estrecha (~0,72).
 * Diamante: frente y mandíbula estrechas (~0,78–0,80 y ~0,74), pómulos máximos.
 * Triangular: mandíbula la más ancha (~1,02) y frente estrecha (~0,80).
 */
type ShapeProfile = {
  lengthOverWidth: number;
  forehead: number;
  cheek: number;
  jaw: number;
  chin: number;
  corner: "soft" | "angular";
};

export const SHAPE_PROFILES: Record<FaceShapeId, ShapeProfile> = {
  oval: { lengthOverWidth: 1.42, forehead: 0.92, cheek: 1, jaw: 0.82, chin: 0.34, corner: "soft" },
  round: { lengthOverWidth: 1.05, forehead: 0.9, cheek: 1, jaw: 0.88, chin: 0.5, corner: "soft" },
  square: { lengthOverWidth: 1.12, forehead: 0.96, cheek: 1, jaw: 0.97, chin: 0.78, corner: "angular" },
  rectangle: { lengthOverWidth: 1.58, forehead: 0.92, cheek: 1, jaw: 0.9, chin: 0.7, corner: "angular" },
  heart: { lengthOverWidth: 1.32, forehead: 1.06, cheek: 0.92, jaw: 0.68, chin: 0.12, corner: "soft" },
  diamond: { lengthOverWidth: 1.36, forehead: 0.8, cheek: 1, jaw: 0.74, chin: 0.14, corner: "soft" },
  triangle: { lengthOverWidth: 1.22, forehead: 0.78, cheek: 0.9, jaw: 1.06, chin: 0.72, corner: "angular" },
};

/** Alias: alto/ancho de la caja de la guía. */
export const SHAPE_ASPECT: Record<FaceShapeId, number> = {
  oval: SHAPE_PROFILES.oval.lengthOverWidth,
  round: SHAPE_PROFILES.round.lengthOverWidth,
  square: SHAPE_PROFILES.square.lengthOverWidth,
  rectangle: SHAPE_PROFILES.rectangle.lengthOverWidth,
  heart: SHAPE_PROFILES.heart.lengthOverWidth,
  diamond: SHAPE_PROFILES.diamond.lengthOverWidth,
  triangle: SHAPE_PROFILES.triangle.lengthOverWidth,
};

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function cubic(a: Pt, b: Pt, c: Pt, d: Pt, steps = 10): Pt[] {
  const points: Pt[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    points.push({
      x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
      y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    });
  }
  return points;
}

function line(a: Pt, b: Pt, steps = 6): Pt[] {
  const points: Pt[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    points.push({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  }
  return points;
}

function ellipseOutline(): Pt[] {
  const points: Pt[] = [];
  for (let i = 0; i < 72; i++) {
    const theta = (i / 72) * Math.PI * 2 - Math.PI / 2;
    points.push({ x: Math.cos(theta), y: Math.sin(theta) });
  }
  return points;
}

function closeSide(right: Pt[]): Pt[] {
  const left = right
    .slice(1, -1)
    .reverse()
    .map((point) => ({ x: -point.x, y: point.y }));
  return [...right, ...left];
}

/** Mitad derecha en coordenadas de cara: y=-1 frente, y=1 mentón, x=1 pómulo. */
function rightSide(id: FaceShapeId): Pt[] {
  const profile = SHAPE_PROFILES[id];
  const forehead = profile.forehead;
  const cheek = profile.cheek;
  const jaw = profile.jaw;
  const chin = { x: 0, y: 1 };

  if (id === "square") {
    const crown = { x: 0, y: -1 };
    const brow = { x: forehead, y: -0.72 };
    const cheekPoint = { x: cheek, y: -0.02 };
    const jawPoint = { x: jaw, y: 0.64 };
    const corner = { x: jaw * 0.98, y: 0.84 };
    return [
      crown,
      ...cubic(crown, { x: forehead * 0.62, y: -1 }, { x: forehead, y: -0.98 }, brow),
      ...line(brow, cheekPoint, 8),
      ...line(cheekPoint, jawPoint, 8),
      ...line(jawPoint, corner, 4),
      ...cubic(corner, { x: jaw * 0.72, y: 1 }, { x: 0.34, y: 1 }, chin),
    ];
  }

  if (id === "rectangle") {
    const crown = { x: 0, y: -1 };
    const brow = { x: forehead, y: -0.7 };
    const cheekPoint = { x: cheek, y: -0.02 };
    const jawPoint = { x: jaw, y: 0.66 };
    const corner = { x: jaw * 0.94, y: 0.86 };
    return [
      crown,
      ...cubic(crown, { x: forehead * 0.5, y: -1 }, { x: forehead, y: -0.94 }, brow),
      ...line(brow, cheekPoint, 8),
      ...line(cheekPoint, jawPoint, 8),
      ...cubic(jawPoint, { x: jaw, y: 0.78 }, { x: corner.x, y: 0.84 }, corner),
      ...cubic(corner, { x: jaw * 0.62, y: 1 }, { x: 0.28, y: 1 }, chin),
    ];
  }

  if (id === "heart") {
    const crown = { x: 0, y: -1 };
    const brow = { x: forehead, y: -0.56 };
    const cheekPoint = { x: cheek, y: -0.02 };
    const jawPoint = { x: jaw, y: 0.6 };
    return [
      crown,
      ...cubic(crown, { x: forehead * 0.7, y: -1 }, { x: forehead, y: -0.9 }, brow),
      ...cubic(brow, { x: forehead, y: -0.26 }, { x: cheek, y: -0.12 }, cheekPoint),
      ...cubic(cheekPoint, { x: cheek * 0.92, y: 0.24 }, { x: jaw, y: 0.42 }, jawPoint),
      ...cubic(jawPoint, { x: jaw * 0.62, y: 0.84 }, { x: 0.12, y: 0.98 }, chin),
    ];
  }

  if (id === "diamond") {
    const crown = { x: 0, y: -1 };
    const brow = { x: forehead, y: -0.52 };
    const cheekPoint = { x: cheek, y: 0.02 };
    const jawPoint = { x: jaw, y: 0.58 };
    return [
      crown,
      ...cubic(crown, { x: forehead * 0.42, y: -0.92 }, { x: forehead, y: -0.7 }, brow),
      ...line(brow, cheekPoint, 7),
      ...line(cheekPoint, jawPoint, 7),
      ...cubic(jawPoint, { x: jaw * 0.62, y: 0.82 }, { x: 0.14, y: 0.97 }, chin),
    ];
  }

  if (id === "triangle") {
    const crown = { x: 0, y: -1 };
    const brow = { x: forehead, y: -0.58 };
    const cheekPoint = { x: cheek, y: 0.02 };
    const jawPoint = { x: jaw, y: 0.68 };
    const corner = { x: jaw * 0.92, y: 0.88 };
    return [
      crown,
      ...cubic(crown, { x: forehead * 0.36, y: -0.96 }, { x: forehead, y: -0.78 }, brow),
      ...line(brow, cheekPoint, 7),
      ...line(cheekPoint, jawPoint, 8),
      ...line(jawPoint, corner, 4),
      ...cubic(corner, { x: jaw * 0.58, y: 1 }, { x: 0.32, y: 1 }, chin),
    ];
  }

  const crown = { x: 0, y: -1 };
  const brow = { x: forehead, y: -0.58 };
  const cheekPoint = { x: cheek, y: -0.02 };
  const jawPoint = { x: jaw, y: 0.55 };
  return [
    crown,
    ...cubic(crown, { x: forehead * 0.55, y: -1 }, { x: forehead, y: -0.84 }, brow),
    ...cubic(brow, { x: forehead, y: -0.28 }, { x: cheek, y: -0.14 }, cheekPoint),
    ...cubic(cheekPoint, { x: cheek, y: 0.2 }, { x: jaw, y: 0.36 }, jawPoint),
    ...cubic(jawPoint, { x: jaw * 0.7, y: 0.78 }, { x: profile.chin, y: 0.96 }, chin),
  ];
}

/** Contorno cerrado. Óvalo y redondo son elipses; el resto sigue frente, pómulo y mandíbula. */
function shapeOutline(id: FaceShapeId): Pt[] {
  if (id === "oval" || id === "round") return ellipseOutline();
  return closeSide(rightSide(id));
}

export type ShapeFit = { cx: number; cy: number; rx: number; ry: number };

type FaceFrame = {
  cx: number;
  cy: number;
  top: number;
  bottom: number;
  foreheadY: number;
  cheekY: number;
  jawY: number;
  halfW: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Frente, pómulos, mandíbula y mentón de esta cara, con un margen fino. */
function readFaceFrame(pixels: PixelPoint[], scale = 1): FaceFrame {
  const bounds = faceBounds(pixels);
  const forehead = pixels[KEY.forehead] ?? { x: bounds.cx, y: bounds.minY };
  const chin = pixels[KEY.chin] ?? { x: bounds.cx, y: bounds.maxY };
  const leftCheek = pixels[KEY.leftCheek];
  const rightCheek = pixels[KEY.rightCheek];
  const leftJaw = pixels[KEY.leftJaw];
  const rightJaw = pixels[KEY.rightJaw];
  const leftBrow = pixels[KEY.leftForehead];
  const rightBrow = pixels[KEY.rightForehead];
  const faceH = Math.max(8, chin.y - forehead.y);
  const cheekW = leftCheek && rightCheek ? Math.abs(rightCheek.x - leftCheek.x) : bounds.width;
  const cy = (forehead.y + chin.y) / 2;
  const halfH = (faceH / 2) * 1.035 * scale;
  const cheekMid = leftCheek && rightCheek ? (leftCheek.y + rightCheek.y) / 2 : cy - faceH * 0.04;
  const jawMid = leftJaw && rightJaw ? (leftJaw.y + rightJaw.y) / 2 : cy + faceH * 0.3;
  const browMid = leftBrow && rightBrow ? (leftBrow.y + rightBrow.y) / 2 : forehead.y + faceH * 0.1;
  const top = cy - halfH;
  const bottom = cy + halfH;
  const cheekY = clamp(cy + (cheekMid - cy) * scale, top + 4, bottom - 8);
  const jawY = clamp(cy + (jawMid - cy) * scale, cheekY + 4, bottom - 4);
  const foreheadY = clamp(cy + (browMid - cy) * scale, top + 2, cheekY - 4);

  return {
    cx: bounds.cx,
    cy,
    top,
    bottom,
    foreheadY,
    cheekY,
    jawY,
    halfW: (cheekW / 2) * 1.035 * scale,
  };
}

/** Pasa la silueta normalizada a la frente, los pómulos, la mandíbula y el mentón medidos. */
function mapGuideY(ny: number, frame: FaceFrame) {
  const stops = [
    { n: -1, y: frame.top },
    { n: -0.58, y: frame.foreheadY },
    { n: -0.02, y: frame.cheekY },
    { n: 0.64, y: frame.jawY },
    { n: 1, y: frame.bottom },
  ];
  if (ny <= stops[0].n) return stops[0].y;
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const next = stops[i];
    if (ny <= next.n) {
      const t = (ny - prev.n) / (next.n - prev.n || 1);
      return lerp(prev.y, next.y, t);
    }
  }
  return stops[stops.length - 1].y;
}

function ellipsePoints(cx: number, cy: number, rx: number, ry: number): Pt[] {
  return ellipseOutline().map((point) => ({
    x: cx + point.x * rx,
    y: cy + point.y * ry,
  }));
}

/** Silueta de la forma, colocada sobre esta cara. */
function faceOutlinePoints(id: FaceShapeId, frame: FaceFrame): Pt[] {
  if (id === "oval") {
    return ellipsePoints(frame.cx, frame.cy, frame.halfW, (frame.bottom - frame.top) / 2);
  }

  if (id === "round") {
    const faceHalfH = (frame.bottom - frame.top) / 2;
    const ry = Math.max(frame.halfW * SHAPE_PROFILES.round.lengthOverWidth, faceHalfH);
    const rx = ry / SHAPE_PROFILES.round.lengthOverWidth;
    return ellipsePoints(frame.cx, frame.cy, rx, ry);
  }

  const fitted = id === "rectangle" ? lengthenFrame(frame, 1.48) : frame;
  return shapeOutline(id).map((point) => ({
    x: fitted.cx + point.x * fitted.halfW,
    y: mapGuideY(point.y, fitted),
  }));
}

/** El rectangular se reconoce por el largo: si la cara es más corta, la guía se alarga centrada en ella. */
function lengthenFrame(frame: FaceFrame, lengthOverWidth: number): FaceFrame {
  const height = frame.bottom - frame.top;
  const target = Math.max(height, frame.halfW * 2 * lengthOverWidth);
  const factor = target / (height || 1);
  const map = (y: number) => frame.cy + (y - frame.cy) * factor;
  return {
    ...frame,
    top: map(frame.top),
    bottom: map(frame.bottom),
    foreheadY: map(frame.foreheadY),
    cheekY: map(frame.cheekY),
    jawY: map(frame.jawY),
  };
}

function boundsFromPoints(points: Pt[]) {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  return {
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
    top,
    bottom,
    left,
    right,
    width: right - left,
    height: bottom - top,
  };
}

export type ShapeGuide = {
  path: string;
  bounds: ReturnType<typeof boundsFromPoints>;
  points: Pt[];
};

/** Guía de la forma elegida, anclada a la cara detectada. */
export function shapeGuideForFace(id: FaceShapeId, pixels: PixelPoint[], scale = 1): ShapeGuide {
  const frame = readFaceFrame(pixels, scale);
  const points = faceOutlinePoints(id, frame);
  return { path: pointsToPath(points), bounds: boundsFromPoints(points), points };
}

/** Encaja la guía en frente, mentón y pómulos. El óvalo copia el largo y el ancho de esa cara. */
export function fitShapeToFace(id: FaceShapeId, pixels: PixelPoint[], scale = 1): ShapeFit {
  const bounds = shapeGuideForFace(id, pixels, scale).bounds;
  return { cx: bounds.cx, cy: bounds.cy, rx: bounds.width / 2, ry: bounds.height / 2 };
}

function outlineToRadii(points: Pt[]): number[] {
  const radii: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2;
    const dirX = Math.cos(theta);
    const dirY = Math.sin(theta);
    let best = 0;
    for (const point of points) {
      const proj = point.x * dirX + point.y * dirY;
      if (proj > best) best = proj;
    }
    radii.push(best || 0.7);
  }
  const max = Math.max(...radii, 0.001);
  return radii.map((value) => value / max);
}

const TEMPLATES: Record<FaceShapeId, number[]> = {
  oval: outlineToRadii(shapeOutline("oval")),
  round: outlineToRadii(shapeOutline("round")),
  square: outlineToRadii(shapeOutline("square")),
  rectangle: outlineToRadii(shapeOutline("rectangle")),
  heart: outlineToRadii(shapeOutline("heart")),
  diamond: outlineToRadii(shapeOutline("diamond")),
  triangle: outlineToRadii(shapeOutline("triangle")),
};

function sampleOutline(pixels: PixelPoint[]) {
  const bounds = faceBounds(pixels);
  const rx = bounds.width / 2 || 1;
  const ry = bounds.height / 2 || 1;
  const oval = FACE_OVAL.map((index) => pixels[index]).filter(Boolean);
  const radii: number[] = [];

  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2;
    const dirX = Math.cos(theta);
    const dirY = Math.sin(theta);
    let best = 0;
    for (const point of oval) {
      const dx = (point.x - bounds.cx) / rx;
      const dy = (point.y - bounds.cy) / ry;
      const proj = dx * dirX + dy * dirY;
      if (proj > best) best = proj;
    }
    radii.push(best || 0.7);
  }

  const max = Math.max(...radii, 0.001);
  return {
    radii: radii.map((value) => value / max),
    bounds,
  };
}

function scoreRadii(a: number[], b: number[]) {
  let error = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const diff = a[i] - b[i];
    error += diff * diff;
  }
  return 1 / (1 + error * 8);
}

export type ShapeRanking = {
  id: FaceShapeId;
  score: number;
  nameKey: FaceShapeId;
};

export function rankFaceShapes(pixels: PixelPoint[], landmarks: Landmark[], width: number, height: number) {
  const { radii, bounds } = sampleOutline(pixels);
  const ratios = ratiosFromLandmarks(landmarks, width, height);
  const heuristic = ratios ? classifyFace(ratios) : "oval";

  const ranking = faceShapeIds
    .map((id) => {
      let score = scoreRadii(radii, TEMPLATES[id]);
      if (id === heuristic) score += 0.12;
      return { id, score, nameKey: id };
    })
    .sort((a, b) => b.score - a.score);

  return { ranking, best: ranking[0].id, radii, bounds, heuristic };
}

export function morphRadii(from: number[], to: number[], t: number) {
  const ease = t * t * (3 - 2 * t);
  return from.map((value, index) => value + (to[index] - value) * ease);
}

export function pathFromRadii(radii: number[], cx: number, cy: number, rx: number, ry: number) {
  return (
    radii
      .map((radius, index) => {
        const theta = (index / radii.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(theta) * radius * rx;
        const y = cy + Math.sin(theta) * radius * ry;
        return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

export function templatePath(id: FaceShapeId, cx: number, cy: number, rx: number, ry?: number) {
  return pointsToPath(outlinePoints(id, cx, cy, rx, ry));
}

/** rx y ry son los semiejes. Si falta el alto, se usa la proporción de la forma. */
function outlinePoints(id: FaceShapeId, cx: number, cy: number, rx: number, ry = rx * SHAPE_PROFILES[id].lengthOverWidth) {
  return shapeOutline(id).map((point) => ({
    x: cx + point.x * rx,
    y: cy + point.y * ry,
  }));
}

function pointsToPath(points: { x: number; y: number }[]) {
  return (
    points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ") + " Z"
  );
}

/** Silueta de la forma elegida ajustada a una caja concreta (el ancho y el alto reales de la cara). */
export function fittedShapePath(id: FaceShapeId, cx: number, cy: number, rx: number, ry?: number) {
  return pointsToPath(outlinePoints(id, cx, cy, rx, ry));
}

function radiusToward(points: { x: number; y: number }[], cx: number, cy: number, dirX: number, dirY: number) {
  let best = 0;
  for (const point of points) {
    const proj = (point.x - cx) * dirX + (point.y - cy) * dirY;
    if (proj > best) best = proj;
  }
  return best;
}

/**
 * Hueco de la cartulina: la forma elegida, agrandada lo justo para que la cara
 * entera quede dentro y se reconozca óvalo, corazón, cuadrado, etc.
 */
export function cartulinaHolePath(id: FaceShapeId, pixels: PixelPoint[]) {
  const face = faceBounds(pixels);
  const oval = FACE_OVAL.map((index) => pixels[index]).filter(Boolean);
  const guide = shapeGuideForFace(id, pixels);
  const cx = guide.bounds.cx;
  const cy = guide.bounds.cy;
  const shape = guide.points;
  const margin = Math.max(face.width, face.height) * 0.1;
  let scale = 1.1;

  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2;
    const dirX = Math.cos(theta);
    const dirY = Math.sin(theta);
    const faceRadius = radiusToward(oval, cx, cy, dirX, dirY) + margin * (dirY < -0.2 ? 1.2 : 1);
    const shapeRadius = radiusToward(shape, cx, cy, dirX, dirY) || 1;
    scale = Math.max(scale, faceRadius / shapeRadius);
  }

  return pointsToPath(
    shape.map((point) => ({
      x: cx + (point.x - cx) * scale,
      y: cy + (point.y - cy) * scale,
    }))
  );
}

/** Caja aproximada de la guía (para colocar controles debajo). */
export function templateBounds(id: FaceShapeId, cx: number, cy: number, rx: number, ry = rx * SHAPE_PROFILES[id].lengthOverWidth) {
  return {
    cx,
    cy,
    top: cy - ry,
    bottom: cy + ry,
    left: cx - rx,
    right: cx + rx,
    width: rx * 2,
    height: ry * 2,
  };
}

export { TEMPLATES };
