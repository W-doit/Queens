"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { clampPose, type OverlayPose } from "@/lib/vision/overlay-pose";

export default function DraggableLayer({
  pose,
  onChange,
  enabled = true,
  applyScale = true,
  children,
  className = "",
  label,
}: {
  pose: OverlayPose;
  onChange: (pose: OverlayPose) => void;
  enabled?: boolean;
  /** La guía del rostro escala el trazo, no la capa entera. */
  applyScale?: boolean;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const drag = useRef<{ x: number; y: number; pose: OverlayPose } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!enabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, pose };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || !drag.current) return;
    const parent = event.currentTarget.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dx = ((event.clientX - drag.current.x) / rect.width) * 100;
    const dy = ((event.clientY - drag.current.y) / rect.height) * 100;
    onChange(
      clampPose({
        ...drag.current.pose,
        offsetX: drag.current.pose.offsetX + dx,
        offsetY: drag.current.pose.offsetY + dy,
      })
    );
  }

  function onPointerUp() {
    drag.current = null;
  }

  return (
    <div
      className={`absolute inset-0 z-[5] ${enabled ? "cursor-grab active:cursor-grabbing touch-none" : "pointer-events-none"} ${className}`}
      style={{
        transform: `translate(${pose.offsetX}%, ${pose.offsetY}%) scale(${applyScale ? pose.scale : 1}) rotate(${pose.rotate}deg)`,
        transformOrigin: "center center",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {children}
      {enabled && label ? (
        <div className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-[11px] text-white">
          {label} · arrastra
        </div>
      ) : null}
    </div>
  );
}

export function OverlayControls({
  pose,
  onChange,
}: {
  pose: OverlayPose;
  onChange: (pose: OverlayPose) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        className="rounded-full border border-neutral-300 bg-white px-3 py-1"
        onClick={() => onChange(clampPose({ ...pose, scale: pose.scale - 0.08 }))}
      >
        −
      </button>
      <span className="text-neutral-500">Tamaño</span>
      <button
        type="button"
        className="rounded-full border border-neutral-300 bg-white px-3 py-1"
        onClick={() => onChange(clampPose({ ...pose, scale: pose.scale + 0.08 }))}
      >
        +
      </button>
      <button
        type="button"
        className="rounded-full border border-neutral-300 bg-white px-3 py-1"
        onClick={() => onChange(clampPose({ ...pose, rotate: pose.rotate - 3 }))}
      >
        ↺
      </button>
      <button
        type="button"
        className="rounded-full border border-neutral-300 bg-white px-3 py-1"
        onClick={() => onChange(clampPose({ ...pose, rotate: pose.rotate + 3 }))}
      >
        ↻
      </button>
      <button
        type="button"
        className="rounded-full border border-neutral-300 bg-white px-3 py-1"
        onClick={() => onChange({ offsetX: 0, offsetY: 0, scale: 1, rotate: 0 })}
      >
        Centrar
      </button>
    </div>
  );
}
