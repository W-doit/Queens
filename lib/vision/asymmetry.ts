import { KEY, dist, toPixels, type Landmark } from "./landmarks";

/** Eje guardado en la foto, de 0 a 1. `y` es el desplazamiento vertical del trazo. */
export type AsymmetryAxis = { x: number; y: number };

/** Centro del rostro: puente, nariz, frente y mentón. */
export function faceMidlineX(landmarks: Landmark[], width: number, height: number) {
  const pixels = toPixels(landmarks, width, height);
  const points = [KEY.noseBridge, KEY.noseTip, KEY.forehead, KEY.chin]
    .map((index) => pixels[index])
    .filter(Boolean);
  if (!points.length) return width / 2;
  return points.reduce((sum, point) => sum + point.x, 0) / points.length;
}

/** Una frase corta: casi nadie es simétrica, y eso se equilibra, no se corrige. */
export function asymmetryNote(
  landmarks: Landmark[],
  width: number,
  height: number,
  axisX = faceMidlineX(landmarks, width, height)
) {
  const pixels = toPixels(landmarks, width, height);
  const leftCheek = pixels[KEY.leftCheek];
  const rightCheek = pixels[KEY.rightCheek];
  const leftEye = pixels[KEY.leftEyeOuter];
  const rightEye = pixels[KEY.rightEyeOuter];
  const leftJaw = pixels[KEY.leftJaw];
  const rightJaw = pixels[KEY.rightJaw];
  if (!leftCheek || !rightCheek || !leftEye || !rightEye) {
    return "Miramos los dos lados. Una raya ladeada equilibra si uno pesa un poco más.";
  }

  const faceW = Math.max(dist(leftCheek, rightCheek), 1);
  const leftSpan = Math.abs(axisX - leftCheek.x);
  const rightSpan = Math.abs(rightCheek.x - axisX);
  const cheekGap = (leftSpan - rightSpan) / faceW;
  const eyeGap = (leftEye.y - rightEye.y) / faceW;
  const jawGap = leftJaw && rightJaw ? (Math.abs(axisX - leftJaw.x) - Math.abs(rightJaw.x - axisX)) / faceW : 0;

  const side = cheekGap > 0.035 || jawGap > 0.04 ? "izquierdo" : cheekGap < -0.035 || jawGap < -0.04 ? "derecho" : null;
  if (!side && Math.abs(eyeGap) < 0.03) {
    return "Los dos lados se equilibran. Puedes llevar la raya al medio o ladeada.";
  }
  if (side && Math.abs(eyeGap) >= 0.03) {
    return `El lado ${side} pesa un poco más, y un ojo queda algo más alto. La raya ladeada y el volumen suave lo equilibran.`;
  }
  if (side) {
    return `El lado ${side} se ve un poco más lleno. La raya ladeada y un poco de volumen lo equilibran.`;
  }
  return "Un ojo queda algo más alto. Un flequillo ladeado o una onda suave igualan la mirada.";
}
