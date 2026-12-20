"use client";

import { useId, useRef, type PointerEvent } from "react";
import {
  accessoryColors,
  clampAccessoryPose,
  defaultAccessoryPose,
  type AccessoryColorId,
  type AccessoryPose,
} from "@/lib/style/accessory-color";
import { GlassesDrawing } from "@/components/sesion/glasses-drawing";
import { poseGlasses, type GlassesStyleId } from "@/lib/vision/glasses";
import { toPixels, type Landmark } from "@/lib/vision/landmarks";
import { overlayImagePoint } from "@/lib/vision/overlay-drag";

/** Montura colocada sobre los ojos de esta cara. Se puede arrastrar. */
export function GlassesOverlay({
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
  style: GlassesStyleId;
  color: AccessoryColorId;
  pose?: AccessoryPose;
  onPoseChange?: (pose: AccessoryPose) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const pixels = toPixels(landmarks, width, height);
  const glasses = poseGlasses(pixels);
  const tone = accessoryColors[color];
  const cx = glasses.x + glasses.width / 2 + pose.x * width;
  const cy = glasses.y + glasses.height / 2 + pose.y * height;
  const drag = useRef<{ x: number; y: number; pose: AccessoryPose } | null>(null);
  const movable = Boolean(onPoseChange);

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
      className={`absolute inset-0 h-full w-full overflow-visible ${movable ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMin slice"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <g transform={`translate(${cx} ${cy}) rotate(${glasses.rotate}) translate(${-glasses.width / 2} ${-glasses.height / 2}) scale(${glasses.width / 200} ${glasses.height / 84})`}>
        <GlassesDrawing style={style} tone={tone} uid={uid} />
      </g>
    </svg>
  );
}
