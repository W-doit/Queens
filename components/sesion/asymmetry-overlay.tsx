"use client";

import { useRef, type PointerEvent } from "react";
import { KEY, faceBounds, toPixels, type Landmark } from "@/lib/vision/landmarks";
import { faceMidlineX, type AsymmetryAxis } from "@/lib/vision/asymmetry";

/** Eje y línea de ojos. Se arrastra sobre la foto para colocarlo en el centro del rostro. */
export function AsymmetryOverlay({
  width,
  height,
  landmarks,
  axis,
  onAxisChange,
  emphasis = "axis",
}: {
  width: number;
  height: number;
  landmarks: Landmark[];
  axis: AsymmetryAxis | null;
  onAxisChange: (axis: AsymmetryAxis) => void;
  /** Qué línea mira este paso: el eje, los ojos o los pómulos. */
  emphasis?: "axis" | "eyes" | "sides";
}) {
  const drag = useRef<{ x: number; y: number; axis: AsymmetryAxis } | null>(null);
  const pixels = toPixels(landmarks, width, height);
  const bounds = faceBounds(pixels);
  const midline = faceMidlineX(landmarks, width, height);
  const axisX = (axis?.x ?? midline / width) * width;
  const shiftY = (axis?.y ?? 0) * height;
  const leftEye = pixels[KEY.leftEyeOuter];
  const rightEye = pixels[KEY.rightEyeOuter];
  const leftCheek = pixels[KEY.leftCheek];
  const rightCheek = pixels[KEY.rightCheek];
  const eyeY = ((leftEye?.y ?? bounds.cy) + (rightEye?.y ?? bounds.cy)) / 2 + shiftY;
  const top = bounds.minY - bounds.height * 0.06 + shiftY;
  const bottom = bounds.maxY + bounds.height * 0.04 + shiftY;
  const left = bounds.minX - bounds.width * 0.08;
  const right = bounds.maxX + bounds.width * 0.08;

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
    const point = imagePoint(event);
    drag.current = { x: point.x, y: point.y, axis: { x: axisX / width, y: axis?.y ?? 0 } };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* El arrastre sigue aunque el puntero no se pueda capturar. */
    }
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current) return;
    const point = imagePoint(event);
    const nextX = drag.current.axis.x + (point.x - drag.current.x) / width;
    const nextY = drag.current.axis.y + (point.y - drag.current.y) / height;
    onAxisChange({
      x: Math.min(0.82, Math.max(0.18, nextX)),
      y: Math.min(0.18, Math.max(-0.18, nextY)),
    });
  }

  function onPointerUp() {
    drag.current = null;
  }

  return (
    <svg
      className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMin slice"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <line
        x1={axisX}
        y1={top}
        x2={axisX}
        y2={bottom}
        stroke={emphasis === "axis" ? "rgba(255,248,235,0.98)" : "rgba(255,248,235,0.45)"}
        strokeWidth={Math.max(emphasis === "axis" ? 2 : 1.2, width * 0.0024)}
        strokeDasharray="5 6"
      />
      <line
        x1={left}
        y1={eyeY}
        x2={right}
        y2={eyeY}
        stroke={emphasis === "eyes" ? "rgba(240,215,164,0.98)" : "rgba(240,215,164,0.4)"}
        strokeWidth={Math.max(emphasis === "eyes" ? 2 : 1.1, width * 0.002)}
      />
      {leftCheek ? (
        <circle
          cx={leftCheek.x}
          cy={leftCheek.y + shiftY}
          r={Math.max(emphasis === "sides" ? 4.5 : 3, width * 0.006)}
          fill={emphasis === "sides" ? "rgba(240,215,164,0.98)" : "rgba(240,215,164,0.45)"}
        />
      ) : null}
      {rightCheek ? (
        <circle
          cx={rightCheek.x}
          cy={rightCheek.y + shiftY}
          r={Math.max(emphasis === "sides" ? 4.5 : 3, width * 0.006)}
          fill={emphasis === "sides" ? "rgba(240,215,164,0.98)" : "rgba(240,215,164,0.45)"}
        />
      ) : null}
    </svg>
  );
}
