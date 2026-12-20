"use client";

import { useId, useMemo } from "react";
import DraggableLayer from "@/components/sesion/draggable-layer";
import { faceShapes, type FaceShapeId } from "@/lib/style";
import { toPixels, type Landmark } from "@/lib/vision/landmarks";
import { clampPose, defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import { SHAPE_ASPECT, shapeGuideForFace, templateBounds, templatePath } from "@/lib/vision/shape-fit";

export function ShapeGuideOverlay({
  width,
  height,
  landmarks,
  shape,
  mirrored = false,
  pose = defaultOverlayPose,
  onPoseChange,
  align = "mid",
}: {
  width: number;
  height: number;
  landmarks: Landmark[] | null;
  shape: FaceShapeId | null;
  mirrored?: boolean;
  pose?: OverlayPose;
  onPoseChange?: (pose: OverlayPose) => void;
  /** El espejo a pantalla completa recorta desde arriba, igual que la foto. */
  align?: "mid" | "top";
}) {
  const uid = useId().replace(/:/g, "");
  const movable = Boolean(onPoseChange);

  const layout = useMemo(() => {
    if (!shape || width < 2 || height < 2) return null;

    if (landmarks && landmarks.length) {
      const pixels = toPixels(landmarks, width, height).map((point) =>
        mirrored ? { x: width - point.x, y: point.y } : point
      );
      const guide = shapeGuideForFace(shape, pixels, pose.scale);
      return {
        path: guide.path,
        box: guide.bounds,
      };
    }

    const cx = width * 0.5;
    const cy = height * 0.38;
    const ry = width * 0.28;
    const rx = (ry / SHAPE_ASPECT[shape]) * pose.scale;
    return {
      path: templatePath(shape, cx, cy, rx),
      box: templateBounds(shape, cx, cy, rx),
    };
  }, [landmarks, shape, width, height, mirrored, pose.scale]);

  const guide = !layout ? (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <mask id={`default-oval-${uid}`}>
          <rect width="100" height="100" fill="white" />
          <ellipse cx="50" cy="40" rx="24" ry="32" fill="black" />
        </mask>
      </defs>
      <rect width="100" height="100" fill="rgba(0,0,0,0.42)" mask={`url(#default-oval-${uid})`} />
      <ellipse cx="50" cy="40" rx="24" ry="32" fill="none" stroke="rgba(244,230,200,0.9)" strokeWidth="0.8" />
    </svg>
  ) : (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={align === "top" ? "xMidYMin slice" : "xMidYMid slice"}
    >
      <defs>
        <mask id={`shape-hole-${uid}`}>
          <rect width={width} height={height} fill="white" />
          <path d={layout.path} fill="black" />
        </mask>
      </defs>
      <rect width={width} height={height} fill="rgba(0,0,0,0.4)" mask={`url(#shape-hole-${uid})`} />
      <path
        d={layout.path}
        fill="none"
        stroke="rgba(244,230,200,0.95)"
        strokeWidth={Math.max(width, height) * 0.0038}
      />
    </svg>
  );

  const scaleButtons =
    movable && layout ? (
      <div
        className="pointer-events-auto absolute z-20 flex -translate-x-1/2 gap-1.5"
        style={{
          left: `${(layout.box.cx / width) * 100}%`,
          top: `${Math.min(92, (layout.box.bottom / height) * 100 + 1.5)}%`,
        }}
      >
        <ScaleButton
          label="−"
          onClick={() => onPoseChange!(clampPose({ ...pose, scale: pose.scale - 0.08 }))}
        />
        <ScaleButton
          label="+"
          onClick={() => onPoseChange!(clampPose({ ...pose, scale: pose.scale + 0.08 }))}
        />
      </div>
    ) : null;

  if (!movable) {
    return <div className="pointer-events-none absolute inset-0">{guide}</div>;
  }

  return (
    <>
      <DraggableLayer pose={pose} onChange={onPoseChange!} enabled applyScale={false}>
        {guide}
      </DraggableLayer>
      {/* Por encima del arrastre: si no, la capa de la guía se come el clic de + y −. */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          transform: `translate(${pose.offsetX}%, ${pose.offsetY}%)`,
        }}
      >
        {scaleButtons}
      </div>
    </>
  );
}

function ScaleButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/55 text-base leading-none text-white shadow-md backdrop-blur-sm"
      aria-label={label === "+" ? "Agrandar guía" : "Reducir guía"}
    >
      {label}
    </button>
  );
}

export function ShapeSidebar({
  value,
  onChange,
}: {
  value: FaceShapeId | null;
  onChange: (id: FaceShapeId) => void;
}) {
  return (
    <div className="pointer-events-auto absolute right-2 top-1/2 z-20 flex max-h-[68%] -translate-y-1/2 flex-col gap-2 overflow-y-auto py-1 pr-0.5">
      {(Object.keys(faceShapes) as FaceShapeId[]).map((id) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`rounded-2xl px-2.5 py-2 text-left shadow-lg backdrop-blur-md transition ${
              active
                ? "bg-[#f7f0e4] text-[#1a1510] ring-2 ring-[#c4a574]"
                : "bg-black/45 text-[#f7f0e4] ring-1 ring-white/20 hover:bg-black/55"
            }`}
          >
            <span className="block font-serif text-sm leading-none">{faceShapes[id].name}</span>
          </button>
        );
      })}
    </div>
  );
}
