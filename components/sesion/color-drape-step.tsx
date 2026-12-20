"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { OverlayControls } from "@/components/sesion/draggable-layer";
import PortraitStage from "@/components/sesion/portrait-stage";
import ColorQuizStep from "@/components/sesion/color-step";
import { resolveSeason, type DepthChoice, type DrapeFamily, type SeasonReading } from "@/lib/style/color";
import { seasons } from "@/lib/style/seasons";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import { type PortraitRecord } from "@/lib/vision/portrait";

type Stage = "compare-metal" | "compare-contrast" | "ring" | "family" | "colors" | "confirm";

const familyMeta: Record<DrapeFamily, { label: string; colors: string[] }> = {
  spring: {
    label: "Primavera",
    colors: ["#F7F0E4", "#F6C6A8", "#E97858", "#E0B15A", "#7EAE6A", "#8FCBD0", "#F3B6C4", "#FF6F61"],
  },
  summer: {
    label: "Verano",
    colors: ["#F4F1EC", "#F4C7D6", "#D4C4E4", "#B7C9DC", "#B7D8D4", "#C9A9C2", "#6E88A8", "#B84B6A"],
  },
  autumn: {
    label: "Otoño",
    colors: ["#F3E0C4", "#C4846A", "#C8922A", "#6E7A3A", "#C4622D", "#B5482A", "#8C5A32", "#3E5C3A"],
  },
  winter: {
    label: "Invierno",
    colors: ["#FFFFFF", "#16181D", "#D61F69", "#1D4ED8", "#0F6E56", "#E10600", "#C5D8E8", "#5C2A54"],
  },
};

const depthByFamily: Record<DrapeFamily, DepthChoice[]> = {
  spring: ["light", "true", "bright"],
  summer: ["light", "true", "soft"],
  autumn: ["soft", "true", "deep"],
  winter: ["deep", "true", "bright"],
};

export default function ColorDrapeStep({
  portrait,
  onDone,
  onBack,
}: {
  portrait: PortraitRecord | null;
  onDone: (reading: SeasonReading) => void;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<"drape" | "quiz">(portrait ? "drape" : "quiz");
  const [stage, setStage] = useState<Stage>("compare-metal");
  const [metal, setMetal] = useState<"gold" | "silver" | "both" | null>(null);
  const [contrast, setContrast] = useState<"black" | "white" | "both" | null>(null);
  const [family, setFamily] = useState<DrapeFamily | null>(null);
  const [activeColor, setActiveColor] = useState("#E97858");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [drapePose, setDrapePose] = useState<OverlayPose>(defaultOverlayPose);

  const ringColors = useMemo(
    () => [...familyMeta.spring.colors, ...familyMeta.summer.colors, ...familyMeta.autumn.colors, ...familyMeta.winter.colors],
    []
  );

  const selectedFamilyColors = family ? familyMeta[family].colors : [];

  const previewSeason = useMemo(() => {
    if (!family) return null;
    const depth = pickDepth(family, activeColor);
    const reading = resolveSeason({
      veins: family === "spring" || family === "autumn" ? "warm" : "cool",
      sun: family === "spring" || family === "autumn" ? "golden" : contrast === "white" ? "burn" : "mixed",
      hair:
        family === "winter"
          ? "dark-cool"
          : family === "summer"
            ? "ash-medium"
            : family === "autumn"
              ? "golden-medium"
              : "golden-light",
      eyes: family === "winter" || family === "summer" ? "cool" : "warm",
      contrast: contrast === "black" || contrast === "white" ? "high" : "medium",
      metal: metal === "gold" ? "gold" : metal === "silver" ? "silver" : "both",
      drape: family,
      depth,
    });
    return { reading, season: seasons[reading.id] };
  }, [family, activeColor, metal, contrast]);

  if (mode === "quiz" || !portrait) {
    return (
      <div className="space-y-4">
        {portrait ? (
          <button type="button" className="text-sm text-neutral-600 underline" onClick={() => setMode("drape")}>
            Volver al estudio de color
          </button>
        ) : null}
        <ColorQuizStep onBack={onBack} onDone={onDone} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Estudio de color</p>
        <h1 className="mt-2 font-serif text-4xl">{titleFor(stage)}</h1>
        <p className="mt-3 text-neutral-600">{leadFor(stage)}</p>
      </div>

      {stage === "compare-metal" || stage === "compare-contrast" ? (
        <div className="grid grid-cols-2 gap-3">
          <ComparePanel
            portrait={portrait}
            color={stage === "compare-metal" ? "#C9A227" : "#111111"}
            label={stage === "compare-metal" ? "Oro" : "Negro"}
            active={stage === "compare-metal" ? metal === "gold" : contrast === "black"}
            onSelect={() => {
              if (stage === "compare-metal") setMetal("gold");
              else setContrast("black");
            }}
          />
          <ComparePanel
            portrait={portrait}
            color={stage === "compare-metal" ? "#C0C6CE" : "#F7F5F2"}
            label={stage === "compare-metal" ? "Plata" : "Blanco"}
            active={stage === "compare-metal" ? metal === "silver" : contrast === "white"}
            onSelect={() => {
              if (stage === "compare-metal") setMetal("silver");
              else setContrast("white");
            }}
          />
        </div>
      ) : (
        <PortraitStage
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          drapeColor={stage === "ring" ? null : activeColor}
          drapeMode={stage === "ring" ? "none" : "cape"}
          paletteAround={stage === "ring" ? ringColors : stage === "colors" || stage === "confirm" ? selectedFamilyColors : null}
          activePaletteIndex={activeIndex}
          onPaletteSelect={(index, color) => {
            setActiveIndex(index);
            setActiveColor(color);
            if (stage === "ring") {
              const familyHit = familyFromRingIndex(index);
              setFamily(familyHit);
            }
          }}
          drapePose={drapePose}
          onDrapePose={setDrapePose}
          editable={stage === "colors" || stage === "confirm" ? "drape" : null}
        />
      )}

      {(stage === "colors" || stage === "confirm") && (
        <OverlayControls pose={drapePose} onChange={setDrapePose} />
      )}

      {stage === "compare-metal" ? (
        <div className="flex flex-wrap gap-2">
          <ChoiceChip active={metal === "gold"} onClick={() => setMetal("gold")} label="Me ilumina el oro" />
          <ChoiceChip active={metal === "silver"} onClick={() => setMetal("silver")} label="Me ilumina la plata" />
          <ChoiceChip active={metal === "both"} onClick={() => setMetal("both")} label="Los dos" />
        </div>
      ) : null}

      {stage === "compare-contrast" ? (
        <div className="flex flex-wrap gap-2">
          <ChoiceChip active={contrast === "black"} onClick={() => setContrast("black")} label="El negro me sienta" />
          <ChoiceChip active={contrast === "white"} onClick={() => setContrast("white")} label="El blanco me sienta" />
          <ChoiceChip active={contrast === "both"} onClick={() => setContrast("both")} label="Depende / los dos" />
        </div>
      ) : null}

      {stage === "family" ? (
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(familyMeta) as DrapeFamily[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFamily(id);
                setActiveColor(familyMeta[id].colors[2]);
                setActiveIndex(2);
              }}
              className={`rounded-2xl border px-4 py-4 text-left ${
                family === id ? "border-neutral-950 bg-white" : "border-neutral-200 bg-white/70"
              }`}
            >
              <span className="mb-3 flex gap-1">
                {familyMeta[id].colors.slice(0, 4).map((color) => (
                  <span key={color} className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: color }} />
                ))}
              </span>
              <span className="font-serif text-xl">{familyMeta[id].label}</span>
            </button>
          ))}
        </div>
      ) : null}

      {stage === "colors" && family ? (
        <div className="space-y-3">
          <p className="text-sm text-neutral-600">Toca un color del anillo o de la fila. Puedes mover el textil si no cae bien sobre el busto.</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {selectedFamilyColors.map((color, index) => (
              <button
                key={color}
                type="button"
                onClick={() => {
                  setActiveColor(color);
                  setActiveIndex(index);
                }}
                className={`h-12 w-12 shrink-0 rounded-full border-2 ${
                  activeIndex === index ? "border-neutral-950" : "border-white"
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Color ${index + 1}`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {stage === "confirm" && previewSeason ? (
        <div className="rounded-3xl bg-white p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">{previewSeason.season.family}</p>
          <h2 className="mt-1 font-serif text-3xl">{previewSeason.season.name}</h2>
          <p className="mt-2 text-sm text-neutral-600">{previewSeason.season.summary}</p>
          <p className="mt-3 text-sm text-neutral-600">
            Metales: {metal === "gold" ? "oro" : metal === "silver" ? "plata" : "ambos"}. Contraste:{" "}
            {contrast === "black" ? "negro" : contrast === "white" ? "blanco" : "mixto"}.
          </p>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            if (stage === "compare-metal") onBack();
            else if (stage === "compare-contrast") setStage("compare-metal");
            else if (stage === "ring") setStage("compare-contrast");
            else if (stage === "family") setStage("ring");
            else if (stage === "colors") setStage("family");
            else setStage("colors");
          }}
        >
          Atrás
        </Button>

        {stage === "compare-metal" ? (
          <Button type="button" disabled={!metal} onClick={() => setStage("compare-contrast")}>
            Seguir
          </Button>
        ) : null}
        {stage === "compare-contrast" ? (
          <Button type="button" disabled={!contrast} onClick={() => setStage("ring")}>
            Ver toda la paleta
          </Button>
        ) : null}
        {stage === "ring" ? (
          <Button
            type="button"
            disabled={!family}
            onClick={() => {
              setStage("family");
            }}
          >
            Elegir estación
          </Button>
        ) : null}
        {stage === "family" ? (
          <Button type="button" disabled={!family} onClick={() => setStage("colors")}>
            Elegir colores
          </Button>
        ) : null}
        {stage === "colors" ? (
          <Button type="button" disabled={activeIndex === null} onClick={() => setStage("confirm")}>
            Ver resultado
          </Button>
        ) : null}
        {stage === "confirm" && previewSeason ? (
          <Button type="button" onClick={() => onDone(previewSeason.reading)}>
            Quedarme con esta estación
          </Button>
        ) : null}
      </div>

      <button type="button" className="text-sm text-neutral-600 underline" onClick={() => setMode("quiz")}>
        Prefiero el test pregunta a pregunta
      </button>
    </div>
  );
}

function ComparePanel({
  portrait,
  color,
  label,
  active,
  onSelect,
}: {
  portrait: PortraitRecord;
  color: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`overflow-hidden rounded-[1.5rem] border text-left ${
        active ? "border-neutral-950" : "border-neutral-200"
      }`}
    >
      <PortraitStage
        imageDataUrl={portrait.imageDataUrl}
        width={portrait.width}
        height={portrait.height}
        landmarks={portrait.landmarks}
        drapeColor={color}
        drapeMode="cape"
        mirrorChrome={false}
        className="rounded-none"
      />
      <div className="bg-white px-3 py-3">
        <span className="font-serif text-xl">{label}</span>
      </div>
    </button>
  );
}

function ChoiceChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm ${
        active ? "border-neutral-950 bg-white" : "border-neutral-200 bg-white/70"
      }`}
    >
      {label}
    </button>
  );
}

function titleFor(stage: Stage) {
  switch (stage) {
    case "compare-metal":
      return "Oro o plata";
    case "compare-contrast":
      return "Negro o blanco";
    case "ring":
      return "Toda la paleta alrededor";
    case "family":
      return "Qué estación te enciende";
    case "colors":
      return "Elige el color sobre ti";
    case "confirm":
      return "Tu estación";
  }
}

function leadFor(stage: Stage) {
  switch (stage) {
    case "compare-metal":
      return "Como en el estudio: un paño metálico a cada lado. Quédate con el que limpia la piel.";
    case "compare-contrast":
      return "Ahora el contraste. Negro y blanco junto a la cara y al busto.";
    case "ring":
      return "Todos los colores del estudio rodean tu espejo. Toca el que te hace más luz; después afinamos.";
    case "family":
      return "Confirmamos la familia. Puedes cambiar si el anillo te llevó a otro sitio.";
    case "colors":
      return "Uno a uno sobre el rostro. Arrastra el textil si quieres bajarlo al busto.";
    case "confirm":
      return "Revisa el resultado con el color elegido alrededor.";
  }
}

function familyFromRingIndex(index: number): DrapeFamily {
  if (index < 8) return "spring";
  if (index < 16) return "summer";
  if (index < 24) return "autumn";
  return "winter";
}

function pickDepth(family: DrapeFamily, color: string): DepthChoice {
  const colors = familyMeta[family].colors;
  const index = Math.max(0, colors.indexOf(color));
  const options = depthByFamily[family];
  if (index <= 1) return options[0];
  if (index >= colors.length - 2) return options[options.length - 1];
  return options[1];
}
