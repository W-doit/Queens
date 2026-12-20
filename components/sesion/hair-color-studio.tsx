"use client";

import { useEffect, useMemo, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import ChipRow from "@/components/sesion/chip-row";
import { defaultHairPose, HaircutOverlay, isHairPose, type HairPose } from "@/components/sesion/haircut-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { seasons, type SeasonId } from "@/lib/style";
import { hairColorBySeason, hairSwatch, hairSwatches } from "@/lib/style/hair-color";
import { type HaircutId } from "@/lib/style/haircuts";
import { type ColorimetryRecord } from "@/lib/style/types";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function HairColorStudio({
  portrait,
  season,
  colorimetry,
  haircut,
  poseValue,
  value,
  onBack,
  onConfirm,
  onPoseChange,
}: {
  portrait: PortraitRecord;
  season: SeasonId;
  colorimetry: ColorimetryRecord | null;
  haircut: HaircutId | null;
  poseValue: HairPose | null;
  value: string | null;
  onBack: () => void;
  onConfirm: (tone: string, pose: HairPose) => void;
  onPoseChange?: (pose: HairPose) => void;
}) {
  const advice = hairColorBySeason[season];
  const seasonData = seasons[season];
  const swatches = useMemo(() => hairSwatches(season), [season]);
  const [tone, setTone] = useState(value && hairSwatch(season, value) ? value : advice.suits[0]);
  const chosen = hairSwatch(season, tone) ?? swatches[0];
  const cut = haircut ?? "lob";
  const [pose, setPose] = useState<HairPose>(isHairPose(poseValue) ? poseValue : defaultHairPose);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const reading = colorimetry
    ? `${seasonData.name}, subtono ${colorimetry.undertone === "cold" ? "frío" : colorimetry.undertone === "warm" ? "cálido" : "neutro"}.`
    : `${seasonData.name}, subtono ${seasonData.undertone === "Cálida" ? "cálido" : "frío"}.`;

  const note = chosen.suits
    ? `${reading} ${chosen.name} te ilumina. Arrastra el pelo si hace falta. Evita ${advice.avoid.slice(0, 2).join(" y ").toLowerCase()}.`
    : `${reading} ${chosen.name} pelea con tu color. Arrastra el pelo si hace falta. Mejor ${advice.suits[0].toLowerCase()}.`;

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge note={note} />

        <ChipRow activeKey={tone}>
          {swatches.map((swatch) => {
            const active = tone === swatch.name;
            return (
              <button
                key={swatch.name}
                type="button"
                aria-pressed={active}
                onClick={() => setTone(swatch.name)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/10"
                  style={{ background: swatch.hex }}
                  aria-hidden
                />
                {swatch.name}
                {swatch.suits ? " · te sienta" : ""}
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
            onClick={() => onConfirm(tone, pose)}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4]"
          >
            Este color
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
              color={chosen.hex}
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
