"use client";

import { useEffect, useMemo, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import ChipRow from "@/components/sesion/chip-row";
import { defaultHairPose, HaircutOverlay, isHairPose, type HairPose } from "@/components/sesion/haircut-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { faceShapes, type FaceShapeId } from "@/lib/style";
import { cutsForFace, haircutSuits, haircuts, type HaircutId } from "@/lib/style/haircuts";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function HaircutStudio({
  portrait,
  faceShape,
  value,
  poseValue,
  onConfirm,
  onBack,
  onPoseChange,
}: {
  portrait: PortraitRecord;
  faceShape: FaceShapeId;
  value: HaircutId | null;
  poseValue: HairPose | null;
  onConfirm: (cut: HaircutId, pose: HairPose) => void;
  onBack: () => void;
  onPoseChange?: (pose: HairPose) => void;
}) {
  const recommended = cutsForFace[faceShape];
  const [cut, setCut] = useState<HaircutId>(value && haircuts[value] ? value : recommended[0]);
  const [pose, setPose] = useState<HairPose>(isHairPose(poseValue) ? poseValue : defaultHairPose);
  const face = faceShapes[faceShape];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const note = useMemo(() => {
    const chosen = haircuts[cut];
    if (haircutSuits(faceShape, cut)) {
      return `${chosen.name}: ${chosen.note} Arrastra el pelo para colocarlo. En tu forma ${face.name.toLowerCase()} este largo te equilibra.`;
    }
    return `${chosen.name}: ${chosen.note} Arrastra el pelo para colocarlo. En tu forma suele sentar mejor ${haircuts[recommended[0]].name.toLowerCase()}.`;
  }, [cut, face.name, faceShape, recommended]);

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge note={note} />

        <ChipRow activeKey={cut}>
          {(Object.keys(haircuts) as HaircutId[]).map((id) => {
            const active = cut === id;
            const suits = haircutSuits(faceShape, id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCut(id);
                  setPose(defaultHairPose);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                {haircuts[id].name}
                {suits ? " · te sienta" : ""}
              </button>
            );
          })}
        </ChipRow>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Atrás"
            onClick={onBack}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d8c4a0] text-2xl leading-none text-[#1a1510]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => onConfirm(cut, pose)}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4]"
          >
            Este corte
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
            <HaircutOverlay
              width={portrait.width}
              height={portrait.height}
              landmarks={portrait.landmarks}
              cut={cut}
              pose={pose}
              onPoseChange={(next) => {
                setPose(next);
                onPoseChange?.(next);
              }}
            />
          </StudioMirror>
        </div>
      </div>
    </div>
  );
}
