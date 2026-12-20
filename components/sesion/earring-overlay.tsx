"use client";

import { useId, useRef, type PointerEvent } from "react";
import {
  accessoryColors,
  clampAccessoryPose,
  defaultAccessoryPose,
  type AccessoryColorId,
  type AccessoryPose,
} from "@/lib/style/accessory-color";
import { type EarringId } from "@/lib/style/earrings";
import { KEY, faceBounds, toPixels, type Landmark, type PixelPoint } from "@/lib/vision/landmarks";
import { overlayImagePoint } from "@/lib/vision/overlay-drag";

/** Pendientes colocados en los lóbulos de esta cara. Se pueden arrastrar. */
export function EarringOverlay({
  width,
  height,
  landmarks,
  style,
  color,
  pose = defaultAccessoryPose,
  onPoseChange,
}: {
  width: number;
  height: number;
  landmarks: Landmark[];
  style: EarringId;
  color: AccessoryColorId;
  pose?: AccessoryPose;
  onPoseChange?: (pose: AccessoryPose) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const pixels = toPixels(landmarks, width, height);
  const ears = earLobes(pixels);
  const drag = useRef<{ x: number; y: number; pose: AccessoryPose } | null>(null);
  const movable = Boolean(onPoseChange);
  if (!ears) return null;
  const tone = accessoryColors[color];
  const size = Math.max(ears.span * 0.07, 8);
  const fill = tone.metal ? `url(#metal-${uid})` : tone.color;

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (!onPoseChange) return;
    const point = overlayImagePoint(event, width, height);
    drag.current = { x: point.x, y: point.y, pose };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* El arrastre sigue aunque el puntero no se pueda capturar. */
    }
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current || !onPoseChange) return;
    const point = overlayImagePoint(event, width, height);
    onPoseChange(
      clampAccessoryPose({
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
      <defs>
        <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tone.dark} />
          <stop offset="28%" stopColor={tone.light} />
          <stop offset="52%" stopColor={tone.color} />
          <stop offset="78%" stopColor={tone.light} />
          <stop offset="100%" stopColor={tone.dark} />
        </linearGradient>
      </defs>
      <g transform={`translate(${pose.x * width} ${pose.y * height})`}>
        <EarringShape x={ears.left.x} y={ears.left.y} size={size} style={style} fill={fill} stroke={tone.dark} />
        <EarringShape x={ears.right.x} y={ears.right.y} size={size} style={style} fill={fill} stroke={tone.dark} />
      </g>
    </svg>
  );
}

function EarringShape({
  x,
  y,
  size,
  style,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  size: number;
  style: EarringId;
  fill: string;
  stroke: string;
}) {
  if (style === "boton") {
    return (
      <g>
        <circle cx={x} cy={y} r={size * 0.42} fill={fill} stroke={stroke} strokeWidth={size * 0.08} />
        <circle cx={x - size * 0.12} cy={y - size * 0.12} r={size * 0.12} fill="rgba(255,255,255,0.7)" />
      </g>
    );
  }
  if (style === "gota") {
    const drop = size * 1.7;
    return (
      <path
        d={`M${x} ${y} C${x - size * 0.55} ${y + drop * 0.35} ${x - size * 0.5} ${y + drop} ${x} ${y + drop} C${x + size * 0.5} ${y + drop} ${x + size * 0.55} ${y + drop * 0.35} ${x} ${y} Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth={size * 0.07}
      />
    );
  }
  if (style === "largo") {
    return (
      <g fill="none" stroke={fill} strokeWidth={size * 0.16} strokeLinecap="round">
        <path d={`M${x} ${y} L${x} ${y + size * 2.6}`} />
        <circle cx={x} cy={y + size * 2.75} r={size * 0.28} fill={fill} stroke={stroke} strokeWidth={size * 0.06} />
      </g>
    );
  }
  const radius = style === "aro-pequeno" ? size * 0.7 : style === "aro-grande" ? size * 1.55 : size * 1.1;
  return (
    <circle
      cx={x}
      cy={y + radius * 0.72}
      r={radius}
      fill="none"
      stroke={fill}
      strokeWidth={size * (style === "aro-grande" ? 0.28 : 0.22)}
    />
  );
}

function earLobes(pixels: PixelPoint[]) {
  const leftCheek = pixels[KEY.leftCheek];
  const rightCheek = pixels[KEY.rightCheek];
  const leftJaw = pixels[KEY.leftJaw] || leftCheek;
  const rightJaw = pixels[KEY.rightJaw] || rightCheek;
  if (!leftCheek || !rightCheek) return null;
  const bounds = faceBounds(pixels);
  const out = bounds.width * 0.045;
  // 234 queda a la derecha de la foto y 454 a la izquierda.
  const left = {
    x: leftCheek.x + (leftCheek.x >= rightCheek.x ? out : -out),
    y: (leftCheek.y + leftJaw.y) / 2 + bounds.height * 0.04,
  };
  const right = {
    x: rightCheek.x + (rightCheek.x >= leftCheek.x ? out : -out),
    y: (rightCheek.y + rightJaw.y) / 2 + bounds.height * 0.04,
  };
  return { left, right, span: bounds.width };
}
