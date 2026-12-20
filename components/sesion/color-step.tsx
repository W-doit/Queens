"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { resolveSeason, type ColorAnswers, type DepthChoice, type DrapeFamily, type SeasonReading } from "@/lib/style/color";

type Choice<T extends string> = { id: T; label: string; hint?: string; colors?: string[] };

const steps: Array<{
  key: keyof ColorAnswers;
  title: string;
  lead: string;
  options: Choice<string>[];
}> = [
  {
    key: "veins",
    title: "Las venas de la muñeca",
    lead: "Míralas a la luz del día, no bajo una bombilla amarilla.",
    options: [
      { id: "warm", label: "Verdes o aceituna", hint: "Suelen ir con un subtono cálido" },
      { id: "cool", label: "Azules o moradas", hint: "Suelen ir con un subtono frío" },
      { id: "neutral", label: "Se mezclan", hint: "Puede ser un subtono neutro" },
    ],
  },
  {
    key: "sun",
    title: "Qué hace tu piel al sol",
    lead: "Sin protección, en los primeros días de verano.",
    options: [
      { id: "golden", label: "Te pones dorada con facilidad" },
      { id: "mixed", label: "Te quemas y después bronceas" },
      { id: "burn", label: "Te quemas rosa y casi no bronceas" },
    ],
  },
  {
    key: "hair",
    title: "Tu pelo natural",
    lead: "El color de raíz, sin tinte. Si te tiñes, piensa en cómo era de adolescente.",
    options: [
      { id: "golden-light", label: "Rubio dorado, fresa o cobrizo claro" },
      { id: "golden-medium", label: "Castaño dorado o cobrizo" },
      { id: "dark-warm", label: "Castaño muy oscuro o negro con reflejo cálido" },
      { id: "ash-light", label: "Rubio ceniza o platino" },
      { id: "ash-medium", label: "Castaño ceniza, sin dorado" },
      { id: "dark-cool", label: "Negro azulado o castaño frío muy oscuro" },
    ],
  },
  {
    key: "eyes",
    title: "El color de tus ojos",
    lead: "El que se ve de cerca, no el que pone el carnet.",
    options: [
      { id: "warm", label: "Ámbar, avellana, verde dorado o miel" },
      { id: "cool", label: "Azul, gris o verde frío" },
      { id: "dark", label: "Marrón oscuro, casi negro" },
      { id: "soft", label: "Marrón suave, gris verdoso o un tono apagado" },
    ],
  },
  {
    key: "contrast",
    title: "El contraste de tu cara",
    lead: "Compara pelo, ojos y piel sin maquillaje.",
    options: [
      { id: "high", label: "Alto", hint: "Pelo oscuro y piel clara, o rasgos muy marcados" },
      { id: "medium", label: "Medio", hint: "Hay diferencia, pero no un salto fuerte" },
      { id: "low", label: "Bajo", hint: "Pelo, ojos y piel viven en tonos cercanos" },
    ],
  },
  {
    key: "metal",
    title: "El metal que te ilumina",
    lead: "Prueba oro y plata junto a la cara, junto a una ventana.",
    options: [
      { id: "gold", label: "El oro" },
      { id: "silver", label: "La plata" },
      { id: "both", label: "Los dos, o no lo tengo claro" },
    ],
  },
];

const drapes: Choice<DrapeFamily>[] = [
  {
    id: "spring",
    label: "Cálidos y luminosos",
    hint: "Melocotón, coral, dorado, agua",
    colors: ["#F6C6A8", "#E97858", "#E0B15A", "#8FCBD0"],
  },
  {
    id: "summer",
    label: "Fríos y empolvados",
    hint: "Rosa polvo, lavanda, azul gris",
    colors: ["#F4C7D6", "#D4C4E4", "#B7C9DC", "#C9A9C2"],
  },
  {
    id: "autumn",
    label: "Cálidos y especiados",
    hint: "Terracota, mostaza, oliva, crema",
    colors: ["#C4622D", "#C8922A", "#6E7A3A", "#F3E0C4"],
  },
  {
    id: "winter",
    label: "Fríos y nítidos",
    hint: "Fucsia, azul real, negro, blanco",
    colors: ["#D61F69", "#1D4ED8", "#111111", "#FFFFFF"],
  },
];

const depths: Record<DrapeFamily, Choice<DepthChoice>[]> = {
  spring: [
    { id: "light", label: "Clara", hint: "Marfil, melocotón pálido y agua", colors: ["#F7F0E4", "#F6C6A8", "#8FCBD0"] },
    { id: "true", label: "Cálida", hint: "Coral, dorado y camel", colors: ["#E97858", "#E0B15A", "#C4965A"] },
    { id: "bright", label: "Brillante", hint: "Limón, turquesa y coral vivo", colors: ["#F2D04B", "#1AA6B8", "#FF6F61"] },
  ],
  summer: [
    { id: "light", label: "Claro", hint: "Rosa bebé, lavanda y azul polvo", colors: ["#F4C7D6", "#D4C4E4", "#B7C9DC"] },
    { id: "true", label: "Frío", hint: "Malva, frambuesa y azul gris", colors: ["#D989A8", "#B84B6A", "#6E88A8"] },
    { id: "soft", label: "Suave", hint: "Piedra, rosa polvo y salvia", colors: ["#E4DDD6", "#E4C2CB", "#A3B5A8"] },
  ],
  autumn: [
    { id: "soft", label: "Suave", hint: "Arena, salvia y terracota diluido", colors: ["#E6D3B8", "#9AAB84", "#C4846A"] },
    { id: "true", label: "Cálido", hint: "Calabaza, mostaza y oliva", colors: ["#E07A3D", "#C8922A", "#6E7A3A"] },
    { id: "deep", label: "Profundo", hint: "Burdeos, chocolate y verde bosque", colors: ["#7A2430", "#5C3A2E", "#1E3D32"] },
  ],
  winter: [
    { id: "deep", label: "Profundo", hint: "Burdeos frío, pino y negro", colors: ["#6E1E3A", "#0E3B3A", "#16181D"] },
    { id: "true", label: "Frío", hint: "Azul real, fucsia y esmeralda", colors: ["#1D4ED8", "#D61F69", "#0F6E56"] },
    { id: "bright", label: "Brillante", hint: "Blanco, cian y rojo puro", colors: ["#FFFFFF", "#00A3C4", "#E10600"] },
  ],
};

const total = steps.length + 2;

export default function ColorStep({
  onDone,
  onBack,
}: {
  onDone: (reading: SeasonReading) => void;
  onBack: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<ColorAnswers>>({});

  function choose(key: keyof ColorAnswers, id: string) {
    const next = { ...answers, [key]: id };
    setAnswers(next);
    if (index < total - 1) {
      setIndex(index + 1);
      return;
    }
    onDone(resolveSeason(next as ColorAnswers));
  }

  function back() {
    if (index === 0) onBack();
    else setIndex(index - 1);
  }

  const drape = answers.drape;
  const screen =
    index < steps.length
      ? steps[index]
      : index === steps.length
        ? {
            key: "drape" as const,
            title: "Qué grupo te hace la cara más luminosa",
            lead: "Imagina estos colores en un paño, junto a la cara, con luz de ventana. Elige el grupo, no el color suelto que más te gusta.",
            options: drapes,
          }
        : {
            key: "depth" as const,
            title: "Dentro de ese grupo, cuál te enciende",
            lead: "Otra vez junto a la cara. Si dudas entre dos, quédate con el que te deja el ojo más claro.",
            options: drape ? depths[drape] : depths.spring,
          };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
          Color · {index + 1} de {total}
        </p>
        <h1 className="mt-2 font-serif text-4xl text-neutral-950">{screen.title}</h1>
        <p className="mt-3 text-neutral-600">{screen.lead}</p>
      </div>
      <div className="space-y-3">
        {screen.options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => choose(screen.key, option.id)}
            className="flex w-full items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white px-4 py-4 text-left hover:border-neutral-950"
          >
            <span>
              <span className="block font-medium text-neutral-950">{option.label}</span>
              {option.hint ? <span className="mt-1 block text-sm text-neutral-500">{option.hint}</span> : null}
            </span>
            {option.colors ? (
              <span className="flex shrink-0 gap-1">
                {option.colors.map((color) => (
                  <span
                    key={color}
                    className="h-7 w-7 rounded-full border border-black/10"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <Button type="button" variant="ghost" onClick={back}>
        Atrás
      </Button>
    </div>
  );
}
