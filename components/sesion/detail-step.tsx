"use client";

import { useEffect, useMemo } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import StudioMirror from "@/components/sesion/studio-mirror";
import { seasons, type FaceShapeId, type SeasonId } from "@/lib/style";
import { hairColorBySeason } from "@/lib/style/hair-color";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function DetailStep({
  portrait,
  faceShape,
  season,
  onBack,
  onDone,
}: {
  portrait: PortraitRecord;
  faceShape: FaceShapeId;
  season: SeasonId;
  onBack: () => void;
  onDone: () => void;
}) {
  const hair = hairColorBySeason[season];
  const seasonData = seasons[season];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const note = useMemo(() => `${hair.suits[0]}. Prueba el tono junto a la cara. ${hair.note}`, [hair]);
  const accent = seasonData.palette[2]?.hex ?? seasonData.palette[0]?.hex ?? "#C9A227";

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge note={note} />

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
            onClick={onDone}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4]"
          >
            Ver pendientes
          </button>
        </div>

        <div className="relative min-h-0 flex-1">
          <StudioMirror
            fill
            imageDataUrl={portrait.imageDataUrl}
            width={portrait.width}
            height={portrait.height}
            landmarks={portrait.landmarks}
            mode="cartulina"
            fabrics={[{ color: accent }]}
            faceShape={faceShape}
          />
        </div>
      </div>
    </div>
  );
}
