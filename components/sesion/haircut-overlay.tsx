"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { haircutPhotos } from "@/lib/style/haircut-photos";
import { type HaircutId } from "@/lib/style/haircuts";
import { KEY, faceBounds, toPixels, type Landmark } from "@/lib/vision/landmarks";

/** Desplazamiento del pelo, en fracción del ancho y del alto de la foto. */
export type HairPose = { x: number; y: number };

export const defaultHairPose: HairPose = { x: 0, y: 0 };

export function isHairPose(value: unknown): value is HairPose {
  if (!value || typeof value !== "object") return false;
  const pose = value as HairPose;
  return typeof pose.x === "number" && typeof pose.y === "number";
}

/** Foto aislada del corte, encajada en la frente y el ancho de esta cara. */
export function HaircutOverlay({
  width,
  height,
  landmarks,
  cut,
  color,
  pose = defaultHairPose,
  onPoseChange,
}: {
  width: number;
  height: number;
  landmarks: Landmark[];
  cut: HaircutId;
  /** Tono a probar. Sin color se muestra el castaño de la foto. */
  color?: string;
  pose?: HairPose;
  onPoseChange?: (pose: HairPose) => void;
}) {
  const photo = haircutPhotos[cut];
  const [src, setSrc] = useState(photo.src);
  const place = placeHair(photo, landmarks, width, height);
  const drag = useRef<{ x: number; y: number; pose: HairPose } | null>(null);
  const movable = Boolean(onPoseChange);

  useEffect(() => {
    if (!color) {
      setSrc(photo.src);
      return;
    }
    let cancelled = false;
    recolorHair(photo.src, color).then((next) => {
      if (!cancelled) setSrc(next);
    });
    return () => {
      cancelled = true;
    };
  }, [color, photo.src]);

  if (!place) return null;

  function imagePoint(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(rect.width / width, rect.height / height);
    const visibleW = rect.width / scale;
    const originX = (width - visibleW) / 2;
    return {
      x: originX + (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (!onPoseChange) return;
    const point = imagePoint(event);
    drag.current = { x: point.x, y: point.y, pose };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* El arrastre sigue aunque el puntero no se pueda capturar. */
    }
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current || !onPoseChange) return;
    const point = imagePoint(event);
    onPoseChange(
      clampHairPose({
        x: drag.current.pose.x + (point.x - drag.current.x) / width,
        y: drag.current.pose.y + (point.y - drag.current.y) / height,
      })
    );
  }

  function onPointerUp() {
    drag.current = null;
  }

  return (
    <svg
      className={`absolute inset-0 h-full w-full ${movable ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMin slice"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <image
        href={src}
        x={place.x + pose.x * width}
        y={place.y + pose.y * height}
        width={place.w}
        height={place.h}
        opacity={0.97}
      />
    </svg>
  );
}

export function clampHairPose(pose: HairPose): HairPose {
  return {
    x: Math.min(0.28, Math.max(-0.28, pose.x)),
    y: Math.min(0.28, Math.max(-0.28, pose.y)),
  };
}

function placeHair(
  photo: (typeof haircutPhotos)[HaircutId],
  landmarks: Landmark[],
  width: number,
  height: number
) {
  const pixels = toPixels(landmarks, width, height);
  const bounds = faceBounds(pixels);
  const forehead = pixels[KEY.forehead];
  if (!forehead || bounds.width < 8) return null;

  const scale = (bounds.width * 1.04) / Math.max(photo.hole.w, 1);
  return {
    x: bounds.cx - photo.hole.cx * scale,
    y: forehead.y - photo.hole.hairline * scale - bounds.height * 0.07,
    w: photo.width * scale,
    h: photo.height * scale,
  };
}

const tintCache = new Map<string, string>();

async function recolorHair(src: string, hex: string) {
  const key = `${src}|${hex}|v2`;
  const cached = tintCache.get(key);
  if (cached) return cached;

  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return src;
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = frame.data;
  const tone = parseHex(hex);

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 8) continue;
    const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    // El tono elegido manda; la foto solo aporta el relieve de las hebras.
    const shade = 0.62 + lum * 0.58;
    data[i] = clamp(tone.r * shade);
    data[i + 1] = clamp(tone.g * shade);
    data[i + 2] = clamp(tone.b * shade);
  }

  ctx.putImageData(frame, 0, 0);
  const url = canvas.toDataURL("image/png");
  tintCache.set(key, url);
  return url;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function parseHex(hex: string) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function clamp(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)));
}
