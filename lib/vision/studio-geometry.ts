import { FACE_OVAL, KEY, faceBounds, mid, type Landmark, type PixelPoint, toPixels } from "./landmarks";

export function studioPoints(landmarks: Landmark[], width: number, height: number) {
  const pixels = toPixels(landmarks, width, height);
  const bounds = faceBounds(pixels);
  const chin = pixels[KEY.chin] || { x: bounds.cx, y: bounds.maxY };
  const forehead = pixels[KEY.forehead] || { x: bounds.cx, y: bounds.minY };
  const leftCheek = pixels[KEY.leftCheek] || { x: bounds.minX, y: bounds.cy };
  const rightCheek = pixels[KEY.rightCheek] || { x: bounds.maxX, y: bounds.cy };
  const leftJaw = pixels[KEY.leftJaw] || leftCheek;
  const rightJaw = pixels[KEY.rightJaw] || rightCheek;
  const nose = pixels[KEY.noseTip] || mid(forehead, chin);

  const faceH = Math.max(bounds.height, 1);
  const faceW = Math.max(bounds.width, 1);

  const leftShoulder = {
    x: Math.max(0, leftCheek.x - faceW * 0.95),
    y: chin.y + faceH * 0.55,
  };
  const rightShoulder = {
    x: Math.min(width, rightCheek.x + faceW * 0.95),
    y: chin.y + faceH * 0.55,
  };
  const chest = {
    x: bounds.cx,
    y: Math.min(height, chin.y + faceH * 1.55),
  };

  return {
    pixels,
    bounds,
    chin,
    forehead,
    leftCheek,
    rightCheek,
    leftJaw,
    rightJaw,
    nose,
    leftShoulder,
    rightShoulder,
    chest,
    faceH,
    faceW,
    width,
    height,
  };
}

export function faceOutlinePath(pixels: PixelPoint[]) {
  return (
    FACE_OVAL.map((index, i) => {
      const point = pixels[index];
      if (!point) return "";
      return `${i === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    }).join(" ") + " Z"
  );
}

/** Altura donde empieza la tela: justo bajo el mentón, a la altura del cuello. */
export function capeTop(geo: ReturnType<typeof studioPoints>) {
  return geo.chin.y + geo.faceH * 0.015;
}

/**
 * Tela sobre el cuello y los hombros: el centro queda plano para encajar con el cuello
 * y cae hacia los lados. Devuelve la silueta, el borde superior y unos pliegues.
 */
export function drapeShape(geo: ReturnType<typeof studioPoints>) {
  const { bounds, faceW, faceH, width, height, leftJaw, rightJaw } = geo;
  const top = capeTop(geo);
  const cx = bounds.cx;
  const fall = faceW * 0.38;
  // El cuello es más estrecho que la mandíbula: ahí el borde se mantiene plano.
  const jawHalf = Math.abs(rightJaw.x - leftJaw.x) / 2;
  const neckHalf = Math.max(faceW * 0.22, Math.min(faceW * 0.38, jawHalf * 0.72));

  const edgeY = (x: number) => {
    const d = Math.abs(x - cx);
    if (d <= neckHalf) return top;
    const t = (d - neckHalf) / faceW;
    return top + fall * (1 - Math.exp(-t * t * 1.6));
  };
  const leftX = Math.min(0, cx - faceW * 2.2);
  const rightX = Math.max(width, cx + faceW * 2.2);
  const n = (value: number) => value.toFixed(1);

  const steps = 56;
  const edgePoints = Array.from({ length: steps + 1 }, (_, index) => {
    const x = leftX + ((rightX - leftX) * index) / steps;
    return `${index === 0 ? "M" : "L"}${n(x)} ${n(edgeY(x))}`;
  });
  const edge = edgePoints.join(" ");
  const path = `${edge} L${n(rightX)} ${n(height)} L${n(leftX)} ${n(height)} Z`;

  // Pliegues: dónde nacen y dónde acaban (en anchos de cara desde el centro), cuánto se curvan
  // y cuánto se marcan. Irregulares a propósito, y más marcados hacia los hombros.
  const folds = [
    { from: -1.55, to: -2.15, bend: -0.16, weight: 1 },
    { from: -1.05, to: -1.28, bend: 0.12, weight: 0.85 },
    { from: -0.62, to: -0.48, bend: -0.1, weight: 0.55 },
    { from: -0.18, to: -0.08, bend: 0.07, weight: 0.35 },
    { from: 0.28, to: 0.42, bend: -0.08, weight: 0.45 },
    { from: 0.7, to: 0.95, bend: 0.11, weight: 0.75 },
    { from: 1.15, to: 1.5, bend: -0.13, weight: 0.95 },
    { from: 1.7, to: 2.25, bend: 0.14, weight: 1 },
  ].flatMap(({ from, to, bend, weight }) => {
    const x0 = cx + from * faceW;
    const x1 = cx + to * faceW;
    const y0 = edgeY(x0) + faceH * 0.05;
    const length = height - y0;
    if (length <= 0) return [];
    const d = `M${n(x0)} ${n(y0)} C${n(x0 + bend * faceW)} ${n(y0 + length * 0.35)} ${n(x1 - bend * faceW)} ${n(
      y0 + length * 0.65
    )} ${n(x1)} ${n(height)}`;
    return [{ d, weight }];
  });

  return { top, cx, path, edge, folds };
}

export function ovalFrame(geo: ReturnType<typeof studioPoints>) {
  const { bounds, faceW, faceH } = geo;
  const padX = faceW * 0.22;
  const padY = faceH * 0.18;
  return {
    cx: bounds.cx,
    cy: bounds.cy - faceH * 0.02,
    rx: bounds.width / 2 + padX,
    ry: bounds.height / 2 + padY,
    card: {
      x: bounds.cx - bounds.width / 2 - padX * 1.55,
      y: bounds.cy - bounds.height / 2 - padY * 1.45,
      w: bounds.width + padX * 3.1,
      h: bounds.height + padY * 2.7,
    },
  };
}

export function visagismoGuides(geo: ReturnType<typeof studioPoints>) {
  const { bounds, forehead, chin, leftCheek, rightCheek, faceH, nose } = geo;
  const third = (chin.y - forehead.y) / 3;
  const hairMark = chin.y + faceH * 0.55;
  return {
    symmetry: { x1: bounds.cx, y1: forehead.y - faceH * 0.08, x2: bounds.cx, y2: hairMark },
    thirds: [forehead.y + third, forehead.y + third * 2],
    widest: { x1: leftCheek.x, y1: leftCheek.y, x2: rightCheek.x, y2: rightCheek.y },
    jaw: { x1: leftCheek.x, y1: leftCheek.y, x2: chin.x, y2: chin.y, x3: rightCheek.x, y3: rightCheek.y },
    hairLength: hairMark,
    nose,
  };
}
