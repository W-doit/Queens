"use client";

import { useEffect, useMemo, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import { AsymmetryOverlay } from "@/components/sesion/asymmetry-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { asymmetryNote, faceMidlineX, type AsymmetryAxis } from "@/lib/vision/asymmetry";
import { type PortraitRecord } from "@/lib/vision/portrait";

const steps = [
  {
    id: "eje",
    label: "Eje",
    emphasis: "axis" as const,
    tip: "Arrastra el eje hasta que pase por el centro de la frente, la nariz y el mentón. Así comparamos los dos lados.",
  },
  {
    id: "ojos",
    label: "Ojos",
    emphasis: "eyes" as const,
    tip: "Mira la línea de los ojos. Si uno queda más alto, un flequillo ladeado o una onda suave igualan la mirada.",
  },
  {
    id: "lados",
    label: "Lados",
    emphasis: "sides" as const,
    tip: "",
  },
] as const;

export default function AsymmetryStep({
  portrait,
  axis,
  onAxisChange,
  onBack,
  onDone,
}: {
  portrait: PortraitRecord;
  axis: AsymmetryAxis | null;
  onAxisChange: (axis: AsymmetryAxis) => void;
  onBack: () => void;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const step = steps[index];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const reading = useMemo(() => {
    const axisX =
      (axis?.x ?? faceMidlineX(portrait.landmarks, portrait.width, portrait.height) / portrait.width) * portrait.width;
    return asymmetryNote(portrait.landmarks, portrait.width, portrait.height, axisX);
  }, [axis, portrait]);

  const note = step.id === "lados" ? reading : step.tip;

  function back() {
    if (index === 0) onBack();
    else setIndex((value) => value - 1);
  }

  function next() {
    if (index === steps.length - 1) onDone();
    else setIndex((value) => value + 1);
  }

  return (
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
        <AsesoraBadge note={note} />

        <div className="flex flex-wrap gap-1.5">
          {steps.map((item, itemIndex) => {
            const active = itemIndex === index;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setIndex(itemIndex)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Atrás"
            onClick={back}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d8c4a0] text-2xl leading-none text-[#1a1510]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={next}
            className="h-11 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4]"
          >
            {index === steps.length - 1 ? "Ver cortes" : "Seguir"}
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
            <AsymmetryOverlay
              width={portrait.width}
              height={portrait.height}
              landmarks={portrait.landmarks}
              axis={axis}
              onAxisChange={onAxisChange}
              emphasis={step.emphasis}
            />
          </StudioMirror>
        </div>
      </div>
    </div>
  );
}
