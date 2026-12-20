"use client";

import { useEffect, useMemo, useState } from "react";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import StudioMirror, { fabricCss, type Fabric } from "@/components/sesion/studio-mirror";
import {
  familiesFor,
  resolveUndertone,
  seasonFromChoice,
  type Choice3,
  type ContrastChoice,
  type DepthChoice,
  type DrapeFamily,
  type SeasonReading,
} from "@/lib/style/color";
import { seasons } from "@/lib/style/seasons";
import { type FaceShapeId } from "@/lib/style/types";
import { type PortraitRecord } from "@/lib/vision/portrait";

type Phase = "contraste" | "metales" | "confirma" | "familia" | "nivel" | "confirmar";
type Option = { id: string; label: string; colors: Fabric[] };

const phases: Phase[] = ["contraste", "metales", "confirma", "familia", "nivel", "confirmar"];

const plain = (color: string): Fabric => ({ color });

const WHITE = plain("#F7F5F3");
const BLACK = plain("#16181D");

// Un color plano no brilla: el plata se ve gris y el dorado, amarillo. El metal se reconoce por
// el reflejo claro junto a la sombra oscura, así que estas dos telas llevan los tres tonos.
// Plata de paño metalizado: claro y frío, no gris medio. Dorado de draping: #C9A24B, no amarillo limón.
const SILVER: Fabric = { color: "#E6EBF1", light: "#FFFFFF", dark: "#8E99A8" };
const GOLD: Fabric = { color: "#C9A24B", light: "#F8E7B0", dark: "#7A5A16" };

const metalPair = { cold: { fabric: SILVER, label: "Plata" }, warm: { fabric: GOLD, label: "Dorado" } };
const colorPair = {
  cold: { fabric: plain("#C2185B"), label: "Fucsia" },
  warm: { fabric: plain("#E67E22"), label: "Naranja" },
};

const fans: Record<DrapeFamily, { label: string; colors: string[] }> = {
  spring: { label: "Primavera", colors: ["#F7F0E4", "#F6C6A8", "#E97858", "#E0B15A", "#7EAE6A", "#8FCBD0"] },
  summer: { label: "Verano", colors: ["#F4F1EC", "#F4C7D6", "#D4C4E4", "#B7C9DC", "#B7D8D4", "#6E88A8"] },
  autumn: { label: "Otoño", colors: ["#F3E0C4", "#C4846A", "#C8922A", "#6E7A3A", "#C4622D", "#8C5A32"] },
  winter: { label: "Invierno", colors: ["#FFFFFF", "#16181D", "#D61F69", "#1D4ED8", "#0F6E56", "#E10600"] },
};

const depthOptions: Record<DrapeFamily, { id: DepthChoice; label: string; hex: string }[]> = {
  spring: [
    { id: "light", label: "Clara", hex: "#F6C6A8" },
    { id: "true", label: "Cálida", hex: "#E97858" },
    { id: "bright", label: "Brillante", hex: "#FF6F61" },
  ],
  summer: [
    { id: "light", label: "Clara", hex: "#F4C7D6" },
    { id: "true", label: "Fría", hex: "#6E88A8" },
    { id: "soft", label: "Suave", hex: "#C9A9C2" },
  ],
  autumn: [
    { id: "soft", label: "Suave", hex: "#C4846A" },
    { id: "true", label: "Cálida", hex: "#C8922A" },
    { id: "deep", label: "Profunda", hex: "#8C5A32" },
  ],
  winter: [
    { id: "deep", label: "Profunda", hex: "#16181D" },
    { id: "true", label: "Fría", hex: "#1D4ED8" },
    { id: "bright", label: "Brillante", hex: "#D61F69" },
  ],
};

const HOW_TO_PICK = "Deja marcado el que mejor te queda y pulsa «Así me veo mejor».";
const HOW_TO_COMBINE =
  "Combinar es mitad y mitad. Déjalo marcado si no estás segura o te ves igual de bien con los dos.";

export default function ColorimetryStudio({
  portrait,
  faceShape,
  onDone,
  onBack,
}: {
  portrait: PortraitRecord;
  /** Forma elegida al tomar la foto: con ella se recorta la cartulina. */
  faceShape: FaceShapeId | null;
  onDone: (reading: SeasonReading) => void;
  onBack: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("contraste");
  const [contrast, setContrast] = useState<ContrastChoice | null>(null);
  const [metal, setMetal] = useState<Choice3 | null>(null);
  const [confirm, setConfirm] = useState<Choice3 | null>(null);
  const [family, setFamily] = useState<DrapeFamily | null>(null);
  const [depth, setDepth] = useState<DepthChoice | null>(null);
  const [tryHex, setTryHex] = useState<string | null>(null);
  const [cartulina, setCartulina] = useState(false);
  const [combineFlipped, setCombineFlipped] = useState(false);
  const [info, setInfo] = useState({ open: true, tick: 0 });

  // La ayuda aparece sola y se retira sola.
  useEffect(() => {
    if (!info.open) return;
    const timer = setTimeout(() => setInfo((current) => ({ ...current, open: false })), 7000);
    return () => clearTimeout(timer);
  }, [info]);

  // La prueba ocupa toda la pantalla: la página de detrás no debe moverse.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const sides = <T,>(left: T, right: T): [T, T] => (combineFlipped ? [right, left] : [left, right]);
  const undertone = metal && confirm ? resolveUndertone(metal, confirm) : null;
  const familyList = undertone ? familiesFor(undertone) : [];
  const depthHex = family && depth ? depthOptions[family].find((option) => option.id === depth)?.hex ?? null : null;

  const reading = useMemo(() => {
    if (!contrast || !metal || !confirm || !family || !depth || !undertone) return null;
    return seasonFromChoice({ contrast, metal, confirm, undertone, family, depth });
  }, [contrast, metal, confirm, family, depth, undertone]);

  const season = reading ? seasons[reading.id] : null;

  let note = "";
  let help = HOW_TO_PICK;
  let options: Option[] = [];
  let selected: string | null = null;
  let drape: Fabric[] = [];

  if (phase === "contraste") {
    note =
      "Blanco o negro. Mira tu cara, no la tela. ¿Con cuál se suavizan las ojeras? ¿Cuál te da más luz y unifica el rostro?";
    help = `${HOW_TO_PICK} ${HOW_TO_COMBINE}`;
    options = [
      { id: "white", label: "Blanco", colors: [WHITE] },
      { id: "black", label: "Negro", colors: [BLACK] },
      { id: "both", label: "Combinar", colors: sides(WHITE, BLACK) },
    ];
    selected = contrast;
    drape = contrast === "white" ? [WHITE] : contrast === "black" ? [BLACK] : contrast === "both" ? sides(WHITE, BLACK) : [];
  } else if (phase === "metales" || phase === "confirma") {
    const pair = phase === "metales" ? metalPair : colorPair;
    const choice = phase === "metales" ? metal : confirm;
    note =
      phase === "metales"
        ? "Plata o dorado. ¿Con cuál ves la piel más limpia y descansada?"
        : "Fucsia o naranja. Confirma si el frío o el cálido te sienta mejor.";
    help = `${HOW_TO_PICK} ${HOW_TO_COMBINE}`;
    options = [
      { id: "cold", label: pair.cold.label, colors: [pair.cold.fabric] },
      { id: "warm", label: pair.warm.label, colors: [pair.warm.fabric] },
      { id: "both", label: "Combinar", colors: sides(pair.cold.fabric, pair.warm.fabric) },
    ];
    selected = choice;
    drape =
      choice === "cold"
        ? [pair.cold.fabric]
        : choice === "warm"
          ? [pair.warm.fabric]
          : choice === "both"
            ? sides(pair.cold.fabric, pair.warm.fabric)
            : [];
  } else if (phase === "familia") {
    note =
      undertone === "cold"
        ? "Eres fría. Verano o invierno: ¿cuál se integra contigo?"
        : undertone === "warm"
          ? "Eres cálida. Primavera u otoño: ¿cuál se integra contigo?"
          : "Las dos pruebas no coinciden. Prueba las cuatro y quédate con la que te ilumina.";
    options = familyList.map((id) => ({ id, label: fans[id].label, colors: fans[id].colors.map(plain) }));
    selected = family;
    drape = family ? fans[family].colors.map(plain) : [];
  } else if (phase === "nivel" && family) {
    note = `${fans[family].label}, tres intensidades. ¿Con cuál se te ve mejor cara?`;
    options = depthOptions[family].map((option) => ({ id: option.id, label: option.label, colors: [plain(option.hex)] }));
    selected = depth;
    drape = depthHex ? [plain(depthHex)] : fans[family].colors.map(plain);
  } else if (season) {
    const worn = season.palette.find((color) => color.hex === tryHex);
    note = `${season.name}, subtono ${season.undertone === "Cálida" ? "cálido" : "frío"}. ${
      worn ? `Llevas ${worn.name.toLowerCase()}.` : "Toca un color para probarlo."
    }`;
    help = "Toca un color para verlo en ti. Cuando quieras, sigue al detalle.";
    options = season.palette.slice(0, 6).map((color) => ({ id: color.hex, label: color.name, colors: [plain(color.hex)] }));
    selected = tryHex;
    drape = tryHex ? [plain(tryHex)] : depthHex ? [plain(depthHex)] : [];
  }

  const canContinue = phase === "confirmar" ? Boolean(reading) : Boolean(selected);
  const cta = phase === "confirmar" ? "Seguir" : canContinue ? "Así me veo mejor" : "Elige una opción";

  function select(id: string) {
    const combined =
      (phase === "contraste" && contrast === "both") ||
      (phase === "metales" && metal === "both") ||
      (phase === "confirma" && confirm === "both");
    if (id === "both" && combined) {
      setCombineFlipped((value) => !value);
      setInfo((current) => (current.open ? { ...current, open: false } : current));
      return;
    }
    if (id === "both") setCombineFlipped(false);

    if (phase === "contraste") setContrast(id as ContrastChoice);
    else if (phase === "metales") {
      if (id !== metal) {
        setFamily(null);
        setDepth(null);
      }
      setMetal(id as Choice3);
      setTryHex(null);
    } else if (phase === "confirma") {
      if (id !== confirm) {
        setFamily(null);
        setDepth(null);
      }
      setConfirm(id as Choice3);
      setTryHex(null);
    } else if (phase === "familia") {
      setFamily(id as DrapeFamily);
      setDepth(null);
      setTryHex(null);
    } else if (phase === "nivel") {
      setDepth(id as DepthChoice);
      setTryHex(null);
    } else setTryHex(id);

    // Al probar, la ayuda se quita para no tapar la tela.
    setInfo((current) => (current.open ? { ...current, open: false } : current));
  }

  function next() {
    if (!canContinue) return;
    if (phase === "confirmar") {
      if (reading) onDone(reading);
      return;
    }
    setPhase(phases[phases.indexOf(phase) + 1]);
  }

  function back() {
    if (phase === "contraste") onBack();
    else setPhase(phases[phases.indexOf(phase) - 1]);
  }

  return (
    // Pantalla completa: tapa la cabecera y el pie de la web mientras dura la prueba.
    <div className="fixed inset-0 z-30 bg-[linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_100%)]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col gap-2 p-2.5">
      <AsesoraBadge
        note={note}
        action={
          <button
            type="button"
            aria-label="Cómo elegir"
            onClick={() => setInfo((current) => ({ open: !current.open, tick: current.tick + 1 }))}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#c4a574] font-serif text-sm italic text-[#8a7355]"
          >
            i
          </button>
        }
      />

      <div className="flex gap-2">
        {options.map((option) => (
          <OptionChip
            key={option.id}
            option={option}
            active={selected === option.id}
            swatchOnly={phase === "confirmar"}
            onClick={() => select(option.id)}
          />
        ))}
      </div>

      <div className="relative min-h-0 flex-1">
        <StudioMirror
          fill
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          mode={cartulina ? "cartulina" : "telas"}
          fabrics={drape}
          faceShape={faceShape}
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span />
          <div className="flex rounded-full bg-[#fffaf3]/90 p-0.5 shadow-sm ring-1 ring-black/10">
            {[
              { label: "Tela", value: false },
              { label: "Cartulina", value: true },
            ].map((view) => (
              <button
                key={view.label}
                type="button"
                aria-pressed={cartulina === view.value}
                onClick={() => setCartulina(view.value)}
                className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.12em] transition ${
                  cartulina === view.value ? "bg-[#1a1510] text-[#f7f0e4]" : "text-[#5c4c38]"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-hidden={!info.open}
          tabIndex={info.open ? 0 : -1}
          onClick={() => setInfo((current) => ({ ...current, open: false }))}
          className={`absolute inset-x-3 bottom-[4.75rem] rounded-2xl border border-[#e6dccb] bg-[#fffaf3]/95 px-4 py-3 text-left text-sm leading-snug text-[#3d3226] shadow-lg backdrop-blur transition-opacity duration-300 ${
            info.open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {help}
        </button>

        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2">
          <button
            type="button"
            aria-label="Atrás"
            onClick={back}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fffaf3]/90 text-2xl leading-none text-[#1a1510] shadow-md ring-1 ring-black/10"
          >
            ‹
          </button>
          <button
            type="button"
            disabled={!canContinue}
            onClick={next}
            className="h-12 flex-1 rounded-full bg-[#1a1510] text-sm font-medium tracking-wide text-[#f7f0e4] shadow-lg ring-1 ring-[#f7f0e4]/60 transition disabled:opacity-60"
          >
            {cta}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}

function OptionChip({
  option,
  active,
  swatchOnly,
  onClick,
}: {
  option: Option;
  active: boolean;
  /** Solo el color, sin nombre (para la paleta final). */
  swatchOnly: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={swatchOnly ? option.label : undefined}
      onClick={onClick}
      className={`min-w-0 flex-1 overflow-hidden rounded-2xl border transition ${
        active
          ? "border-[#1a1510] bg-[#1a1510] text-[#f7f0e4] shadow-md ring-2 ring-[#c4a574] ring-offset-1 ring-offset-[#f1eadf]"
          : "border-[#e0d3bd] bg-[#fffaf3] text-[#1a1510]"
      }`}
    >
      <span className={`flex ${swatchOnly ? "h-11" : "h-7 border-b border-black/10"}`}>
        {option.colors.map((fabric, index) => (
          <span key={index} className="flex-1" style={{ background: fabricCss(fabric) }} />
        ))}
      </span>
      {swatchOnly ? null : (
        <span className="block truncate px-2.5 py-1.5 text-center text-xs font-medium">{option.label}</span>
      )}
    </button>
  );
}

function MirrorPill({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-[#fffaf3]/90 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#5c4c38] shadow-sm ring-1 ring-black/10"
    >
      {label}
    </button>
  );
}
