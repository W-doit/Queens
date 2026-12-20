"use client";

import { useEffect, useMemo, useState } from "react";
import { OverlayControls } from "@/components/sesion/draggable-layer";
import PortraitStage from "@/components/sesion/portrait-stage";
import { faceShapes, seasons, type FaceShapeId, type SeasonId } from "@/lib/style";
import {
  glassesForFace,
  glassesStyles,
  type GlassesStyleId,
} from "@/lib/vision/glasses";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function GlassesStep({
  portrait,
  faceShape,
  season,
  selected,
  onSelect,
}: {
  portrait: PortraitRecord | null;
  faceShape: FaceShapeId;
  season: SeasonId | null;
  selected: GlassesStyleId | null;
  onSelect: (id: GlassesStyleId) => void;
}) {
  const recommended = glassesForFace[faceShape];
  const [active, setActive] = useState<GlassesStyleId>(selected || recommended[0]);
  const [glassesPose, setGlassesPose] = useState<OverlayPose>(defaultOverlayPose);
  const [guidePose, setGuidePose] = useState<OverlayPose>(defaultOverlayPose);
  const metal = season ? seasons[season].metals.toLowerCase() : "";
  const frameColor = metal.includes("plata") || metal.includes("blanco") ? "#c0c6ce" : "#b08d57";

  useEffect(() => {
    if (!selected) onSelect(recommended[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faceShape]);

  const face = faceShapes[faceShape];
  const ordered = useMemo(() => {
    const rest = glassesStyles.filter((style) => !recommended.includes(style.id));
    return [...recommended.map((id) => glassesStyles.find((style) => style.id === id)!), ...rest];
  }, [recommended]);

  function pick(id: GlassesStyleId) {
    setActive(id);
    onSelect(id);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Prueba las gafas</h1>
        <p className="mt-3 text-neutral-600">
          Colócalas a mano sobre el espejo: arrastra, agranda o gira hasta que sienten bien en los ojos.
        </p>
      </div>

      {portrait ? (
        <PortraitStage
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          glasses={active}
          glassesColor={frameColor}
          guideShape={faceShape}
          glassesPose={glassesPose}
          onGlassesPose={setGlassesPose}
          guidePose={guidePose}
          onGuidePose={setGuidePose}
          editable="glasses"
        />
      ) : (
        <div className="rounded-[2rem] border border-dashed border-neutral-300 p-8 text-sm text-neutral-600">
          Sin foto fija aún. Vuelve al espejo para capturar cara y busto.
        </div>
      )}

      <OverlayControls pose={glassesPose} onChange={setGlassesPose} />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {ordered.map((style) => {
          const top = recommended.includes(style.id);
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => pick(style.id)}
              className={`min-w-[8.5rem] rounded-2xl border px-4 py-3 text-left ${
                active === style.id ? "border-neutral-950 bg-white" : "border-neutral-200 bg-white/70"
              }`}
            >
              <span className="block font-serif text-lg">{style.name}</span>
              <span className="mt-1 block text-xs text-neutral-500">{top ? "Te sienta" : "Probar"}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white p-5">
        <p className="font-medium">{glassesStyles.find((style) => style.id === active)?.name}</p>
        <p className="mt-2 text-sm text-neutral-600">
          {glassesStyles.find((style) => style.id === active)?.summary}
        </p>
        <p className="mt-3 text-sm text-neutral-600">{face.glasses.intro}</p>
      </div>
    </div>
  );
}
