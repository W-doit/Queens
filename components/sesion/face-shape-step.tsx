"use client";

import { useEffect, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import { ShapeGuideOverlay } from "@/components/sesion/shape-guide-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { faceShapes, faceShapeIds, type FaceShapeId } from "@/lib/style";
import { toPixels } from "@/lib/vision/landmarks";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import { type PortraitRecord } from "@/lib/vision/portrait";
import { rankFaceShapes } from "@/lib/vision/shape-fit";

export default function FaceShapeStep({
  portrait,
  value,
  onConfirm,
  onRetake,
}: {
  portrait: PortraitRecord;
  value: FaceShapeId | null;
  onConfirm: (id: FaceShapeId) => void;
  onRetake: () => void;
}) {
  const [shape, setShape] = useState<FaceShapeId | null>(value);
  const [pose, setPose] = useState<OverlayPose>(defaultOverlayPose);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (value) {
      setShape(value);
      return;
    }
    const pixels = toPixels(portrait.landmarks, portrait.width, portrait.height);
    const fit = rankFaceShapes(pixels, portrait.landmarks, portrait.width, portrait.height);
    setShape(fit.best);
  }, [portrait, value]);

  const face = shape ? faceShapes[shape] : null;

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge
          note={
            face
              ? `¿Encaja ${face.name.toLowerCase()}? Si no, elige otra forma.`
              : "Elige la forma que mejor encaja con tu cara."
          }
        />

        <div className="flex flex-wrap gap-1.5">
          {faceShapeIds.map((id) => {
            const active = shape === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setShape(id);
                  setPose(defaultOverlayPose);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                {faceShapes[id].name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetake}
            className="h-11 shrink-0 rounded-full border border-[#d8c4a0] px-4 text-sm text-[#5c4c38]"
          >
            Otra foto
          </button>
          <button
            type="button"
            disabled={!shape}
            onClick={() => shape && onConfirm(shape)}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4] disabled:opacity-60"
          >
            Esta es mi forma
          </button>
        </div>

        <div className="relative min-h-0 flex-1">
          <StudioMirror
            fill
            imageDataUrl={portrait.imageDataUrl}
            width={portrait.width}
            height={portrait.height}
            landmarks={portrait.landmarks}
            mode="clean"
          >
            <ShapeGuideOverlay
              width={portrait.width}
              height={portrait.height}
              landmarks={portrait.landmarks}
              shape={shape}
              pose={pose}
              onPoseChange={setPose}
              align="top"
            />
          </StudioMirror>
        </div>
      </div>
    </div>
  );
}
