"use client";

import { useEffect, useMemo, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import ChipRow from "@/components/sesion/chip-row";
import { EarringOverlay } from "@/components/sesion/earring-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { faceShapes, type FaceShapeId, type SeasonId } from "@/lib/style";
import {
  accessoryColorIds,
  accessoryColors,
  defaultAccessoryColor,
  defaultAccessoryPose,
  isAccessoryColor,
  isAccessoryPose,
  type AccessoryColorId,
  type AccessoryPose,
} from "@/lib/style/accessory-color";
import {
  earringSeasonNote,
  earringSuits,
  earrings,
  earringsForFace,
  metalForSeason,
  type EarringId,
} from "@/lib/style/earrings";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function EarringStudio({
  portrait,
  faceShape,
  season,
  value,
  colorValue,
  poseValue,
  onBack,
  onConfirm,
  onPoseChange,
}: {
  portrait: PortraitRecord;
  faceShape: FaceShapeId;
  season: SeasonId;
  value: EarringId | null;
  colorValue: AccessoryColorId | null;
  poseValue: AccessoryPose | null;
  onBack: () => void;
  onConfirm: (earring: EarringId, color: AccessoryColorId, pose: AccessoryPose) => void;
  onPoseChange?: (pose: AccessoryPose) => void;
}) {
  const recommended = earringsForFace[faceShape];
  const seasonMetal = metalForSeason(season);
  const [style, setStyle] = useState<EarringId>(value && earrings[value] ? value : recommended[0]);
  const [color, setColor] = useState<AccessoryColorId>(isAccessoryColor(colorValue) ? colorValue : defaultAccessoryColor);
  const [pose, setPose] = useState<AccessoryPose>(isAccessoryPose(poseValue) ? poseValue : defaultAccessoryPose);
  const face = faceShapes[faceShape];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const note = useMemo(() => {
    const chosen = earrings[style];
    const colorNote =
      color === "plata" || color === "dorado"
        ? color === seasonMetal
          ? earringSeasonNote(season)
          : `Puedes probar ${accessoryColors[color].name.toLowerCase()}. Tu estación pide ${seasonMetal === "dorado" ? "dorado" : "plata"}.`
        : `Color ${accessoryColors[color].name.toLowerCase()}. Tu estación pide ${seasonMetal === "dorado" ? "dorado" : "plata"}.`;
    if (earringSuits(faceShape, style)) {
      return `${chosen.name}: ${chosen.note} Arrastra los pendientes para colocarlos. ${colorNote}`;
    }
    return `${chosen.name}: ${chosen.note} Puedes probarlo. Arrastra los pendientes para colocarlos. ${colorNote}`;
  }, [style, color, seasonMetal, season, face.name, faceShape, recommended]);

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge note={note} />

        <ChipRow activeKey={style}>
          {(Object.keys(earrings) as EarringId[]).map((id) => {
            const active = style === id;
            const suits = earringSuits(faceShape, id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStyle(id);
                  setPose(defaultAccessoryPose);
                  onPoseChange?.(defaultAccessoryPose);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                {earrings[id].name}
                {suits ? " · te sienta" : ""}
              </button>
            );
          })}
        </ChipRow>

        <ChipRow activeKey={color}>
          {accessoryColorIds.map((id) => {
            const active = color === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setColor(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/10"
                  style={{ background: accessoryColors[id].color }}
                  aria-hidden
                />
                {accessoryColors[id].name}
                {id === seasonMetal ? " · te sienta" : ""}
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
            onClick={() => onConfirm(style, color, pose)}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4]"
          >
            Estos pendientes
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
            <EarringOverlay
              width={portrait.width}
              height={portrait.height}
              landmarks={portrait.landmarks}
              style={style}
              color={color}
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
