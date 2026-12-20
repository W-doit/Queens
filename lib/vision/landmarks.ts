export type Landmark = { x: number; y: number; z?: number };

/** Contorno Facial Oval de MediaPipe (orden horario). */
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
  400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54,
  103, 67, 109,
] as const;

export const KEY = {
  forehead: 10,
  chin: 152,
  leftCheek: 234,
  rightCheek: 454,
  leftTemple: 127,
  rightTemple: 356,
  leftJaw: 172,
  rightJaw: 397,
  leftForehead: 103,
  rightForehead: 332,
  noseBridge: 168,
  noseTip: 1,
  leftEyeOuter: 33,
  leftEyeInner: 133,
  rightEyeInner: 362,
  rightEyeOuter: 263,
  leftIris: 468,
  rightIris: 473,
} as const;

export type PixelPoint = { x: number; y: number };

export function toPixels(landmarks: Landmark[], width: number, height: number): PixelPoint[] {
  return landmarks.map((point) => ({
    x: point.x * width,
    y: point.y * height,
  }));
}

export function pointAt(pixels: PixelPoint[], index: number) {
  return pixels[index];
}

export function mid(a: PixelPoint, b: PixelPoint): PixelPoint {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function dist(a: PixelPoint, b: PixelPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function faceBounds(pixels: PixelPoint[]) {
  const oval = FACE_OVAL.map((index) => pixels[index]).filter(Boolean);
  const xs = oval.map((p) => p.x);
  const ys = oval.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

export function eyePlacement(pixels: PixelPoint[]) {
  const leftOuter = pixels[KEY.leftEyeOuter];
  const leftInner = pixels[KEY.leftEyeInner];
  const rightInner = pixels[KEY.rightEyeInner];
  const rightOuter = pixels[KEY.rightEyeOuter];
  const leftIris = pixels[KEY.leftIris] || mid(leftOuter, leftInner);
  const rightIris = pixels[KEY.rightIris] || mid(rightInner, rightOuter);
  const bridge = pixels[KEY.noseBridge] || mid(leftIris, rightIris);
  const eyeSpan = dist(leftOuter, rightOuter);
  const angle = Math.atan2(rightIris.y - leftIris.y, rightIris.x - leftIris.x);
  return {
    leftIris,
    rightIris,
    bridge,
    eyeSpan,
    angle,
    center: mid(leftIris, rightIris),
  };
}

export function faceIsFrontal(landmarks: Landmark[]) {
  const nose = landmarks[KEY.noseTip];
  const left = landmarks[KEY.leftCheek];
  const right = landmarks[KEY.rightCheek];
  if (!nose || !left || !right) return false;
  const faceWidth = Math.abs(right.x - left.x);
  const centeredX = nose.x > 0.35 && nose.x < 0.65;
  const centeredY = nose.y > 0.32 && nose.y < 0.7;
  const sized = faceWidth > 0.2 && faceWidth < 0.78;
  return centeredX && centeredY && sized;
}
