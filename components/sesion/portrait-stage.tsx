"use client";

import { useId, useMemo } from "react";
import GlassesFrame from "@/components/sesion/glasses-frame";
import DraggableLayer from "@/components/sesion/draggable-layer";
import { type FaceShapeId } from "@/lib/style/types";
import { type GlassesStyleId, poseGlasses } from "@/lib/vision/glasses";
import { FACE_OVAL, faceBounds, toPixels, type Landmark } from "@/lib/vision/landmarks";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import { pathFromRadii, templatePath } from "@/lib/vision/shape-fit";

export type PortraitStageProps = {
  imageDataUrl: string;
  width: number;
  height: number;
  landmarks: Landmark[];
  guideRadii?: number[] | null;
  guideShape?: FaceShapeId | null;
  showOutline?: boolean;
  glasses?: GlassesStyleId | null;
  glassesColor?: string;
  drapeColor?: string | null;
  drapeMode?: "cape" | "halo" | "none";
  paletteAround?: string[] | null;
  activePaletteIndex?: number | null;
  onPaletteSelect?: (index: number, color: string) => void;
  guidePose?: OverlayPose;
  onGuidePose?: (pose: OverlayPose) => void;
  glassesPose?: OverlayPose;
  onGlassesPose?: (pose: OverlayPose) => void;
  drapePose?: OverlayPose;
  onDrapePose?: (pose: OverlayPose) => void;
  editable?: "guide" | "glasses" | "drape" | null;
  bustCrop?: boolean;
  className?: string;
  mirrorChrome?: boolean;
};

export default function PortraitStage({
  imageDataUrl,
  width,
  height,
  landmarks,
  guideRadii,
  guideShape,
  showOutline = false,
  glasses = null,
  glassesColor = "#1a1a1a",
  drapeColor = null,
  drapeMode = "none",
  paletteAround = null,
  activePaletteIndex = null,
  onPaletteSelect,
  guidePose = defaultOverlayPose,
  onGuidePose,
  glassesPose = defaultOverlayPose,
  onGlassesPose,
  drapePose = defaultOverlayPose,
  onDrapePose,
  editable = null,
  bustCrop = true,
  className = "",
  mirrorChrome = true,
}: PortraitStageProps) {
  const reactId = useId().replace(/:/g, "");
  const maskId = `queens-face-hole-${reactId}`;
  const gradientId = `queens-drape-soft-${reactId}`;
  const pixels = useMemo(() => toPixels(landmarks, width, height), [landmarks, width, height]);
  const bounds = useMemo(() => faceBounds(pixels), [pixels]);
  const pose = useMemo(() => (glasses ? poseGlasses(pixels) : null), [glasses, pixels]);

  const outline = useMemo(
    () =>
      FACE_OVAL.map((index, i) => {
        const point = pixels[index];
        if (!point) return "";
        return `${i === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
      }).join(" ") + " Z",
    [pixels]
  );

  const guidePath = useMemo(() => {
    const rx = bounds.width * 0.58;
    const ry = bounds.height * 0.58;
    if (guideRadii) return pathFromRadii(guideRadii, bounds.cx, bounds.cy, rx, ry);
    if (guideShape) return templatePath(guideShape, bounds.cx, bounds.cy, rx, ry);
    return null;
  }, [guideRadii, guideShape, bounds]);

  const paletteWedges = useMemo(() => {
    if (!paletteAround?.length) return [];
    const cx = bounds.cx;
    const cy = bounds.cy;
    const inner = Math.max(bounds.width, bounds.height) * 0.62;
    const outer = Math.max(width, height) * 0.72;
    const count = paletteAround.length;
    return paletteAround.map((color, index) => {
      const a0 = (index / count) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((index + 1) / count) * Math.PI * 2 - Math.PI / 2;
      const x0 = cx + Math.cos(a0) * inner;
      const y0 = cy + Math.sin(a0) * inner;
      const x1 = cx + Math.cos(a1) * inner;
      const y1 = cy + Math.sin(a1) * inner;
      const x2 = cx + Math.cos(a1) * outer;
      const y2 = cy + Math.sin(a1) * outer;
      const x3 = cx + Math.cos(a0) * outer;
      const y3 = cy + Math.sin(a0) * outer;
      const d = `M${x0} ${y0} L${x1} ${y1} L${x2} ${y2} L${x3} ${y3} Z`;
      return { color, d, index };
    });
  }, [paletteAround, bounds, width, height]);

  const stage = (
    <div className={`relative overflow-hidden bg-[#1c1814] ${bustCrop ? "aspect-[3/4]" : "aspect-[3/4]"} w-full`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageDataUrl}
        alt="Tu espejo"
        className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
      />

      {(drapeColor && drapeMode !== "none") || paletteAround?.length ? (
        <DraggableLayer
          pose={drapePose}
          onChange={(next) => onDrapePose?.(next)}
          enabled={editable === "drape" && Boolean(onDrapePose)}
          label={editable === "drape" ? "Textil" : undefined}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice">
            <defs>
              <mask id={maskId}>
                <rect width={width} height={height} fill="white" />
                <path d={outline} fill="black" />
              </mask>
              <radialGradient id={gradientId} cx="50%" cy="36%" r="68%">
                <stop offset="0%" stopColor={drapeColor || "#000"} stopOpacity="0" />
                <stop offset="40%" stopColor={drapeColor || "#000"} stopOpacity="0.1" />
                <stop offset="100%" stopColor={drapeColor || "#000"} stopOpacity="0.96" />
              </radialGradient>
            </defs>

            {paletteWedges.length ? (
              <g mask={`url(#${maskId})`}>
                {paletteWedges.map((wedge) => (
                  <path
                    key={wedge.index}
                    d={wedge.d}
                    fill={wedge.color}
                    opacity={activePaletteIndex === null || activePaletteIndex === wedge.index ? 0.95 : 0.35}
                    className={onPaletteSelect ? "cursor-pointer" : undefined}
                    onClick={() => onPaletteSelect?.(wedge.index, wedge.color)}
                  />
                ))}
              </g>
            ) : null}

            {drapeColor && drapeMode === "halo" ? (
              <rect width={width} height={height} fill={`url(#${gradientId})`} mask={`url(#${maskId})`} />
            ) : null}
            {drapeColor && drapeMode === "cape" ? (
              <>
                <rect width={width} height={height} fill={drapeColor} mask={`url(#${maskId})`} opacity="0.92" />
                <rect
                  x={0}
                  y={bounds.cy * 0.85}
                  width={width}
                  height={height}
                  fill={drapeColor}
                  mask={`url(#${maskId})`}
                />
              </>
            ) : null}
          </svg>
        </DraggableLayer>
      ) : null}

      <DraggableLayer
        pose={guidePose}
        onChange={(next) => onGuidePose?.(next)}
        enabled={editable === "guide" && Boolean(onGuidePose)}
        label={editable === "guide" ? "Forma" : undefined}
      >
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice">
          {showOutline ? <path d={outline} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} /> : null}
          {guidePath ? (
            <path
              d={guidePath}
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,248,230,0.95)"
              strokeWidth={2.6}
              strokeDasharray="7 5"
            />
          ) : null}
        </svg>
      </DraggableLayer>

      {glasses && pose ? (
        <DraggableLayer
          pose={glassesPose}
          onChange={(next) => onGlassesPose?.(next)}
          enabled={editable === "glasses" && Boolean(onGlassesPose)}
          label={editable === "glasses" ? "Gafas" : undefined}
        >
          <div className="absolute inset-0">
            <div
              style={{
                position: "absolute",
                left: `${(pose.x / width) * 100}%`,
                top: `${(pose.y / height) * 100}%`,
                width: `${(pose.width / width) * 100}%`,
                height: `${(pose.height / height) * 100}%`,
                transform: `rotate(${pose.rotate}deg)`,
                transformOrigin: "center center",
              }}
            >
              <GlassesFrame style={glasses} color={glassesColor} />
            </div>
          </div>
        </DraggableLayer>
      ) : null}
    </div>
  );

  if (!mirrorChrome) {
    return <div className={className}>{stage}</div>;
  }

  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-3 rounded-[2.2rem] bg-gradient-to-br from-[#d8c4a0] via-[#8d7350] to-[#3d3226] opacity-90 blur-[1px]" />
      <div className="relative overflow-hidden rounded-[1.8rem] border border-[#cbb892]/40 bg-[#120f0c] p-2 shadow-[0_30px_80px_rgba(40,25,10,0.35)]">
        <div className="overflow-hidden rounded-[1.35rem] ring-1 ring-white/10">{stage}</div>
        <div className="pointer-events-none absolute inset-x-8 top-5 h-10 rounded-full bg-white/10 blur-md" />
        <p className="mt-2 px-2 pb-1 text-center text-[10px] uppercase tracking-[0.28em] text-[#d8c9a8]/80">
          Espejo Queens · cara y busto
        </p>
      </div>
    </div>
  );
}
