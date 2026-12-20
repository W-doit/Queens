"use client";

import Link from "next/link";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import StudioMirror from "@/components/sesion/studio-mirror";
import { buildSheet } from "@/lib/style";
import { type StyleDraft } from "@/lib/draft";
import { colorimetryChoices, levelLabel } from "@/lib/style/color";
import { hairColorBySeason } from "@/lib/style/hair-color";
import { accessoryColors, isAccessoryColor } from "@/lib/style/accessory-color";
import { earrings, isEarring, isMetal, metals } from "@/lib/style/earrings";
import { haircuts, isHaircut } from "@/lib/style/haircuts";
import { glassesStyles, isGlassesStyle } from "@/lib/vision/glasses";
import { asymmetryNote } from "@/lib/vision/asymmetry";
import { type PortraitRecord } from "@/lib/vision/portrait";

export default function DossierCard({
  profile,
  portrait,
  loggedIn,
  saving,
  note,
  onSave,
}: {
  profile: StyleDraft;
  portrait: PortraitRecord | null;
  loggedIn: boolean;
  saving: boolean;
  note: string;
  onSave: () => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const sheet = buildSheet(profile);
  const hairColor = sheet.season ? hairColorBySeason[sheet.season.id] : null;
  const accent = sheet.season?.palette[2]?.hex ?? "#C9A227";

  async function share() {
    const text = [
      "Queens · Resumen de sesión",
      sheet.season
        ? `Estación: ${sheet.season.name} · subtono ${sheet.season.undertone.toLowerCase()}${
            profile.colorimetry ? ` · nivel ${levelLabel(profile.colorimetry.family, profile.colorimetry.depth)}` : ""
          }`
        : null,
      profile.colorimetry ? colorimetryChoices(profile.colorimetry) : null,
      sheet.face ? `Rostro: ${sheet.face.name}` : null,
      sheet.season ? `Metales: ${sheet.season.metals}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Queens · Diagnóstico", text });
        return;
      } catch {
        // fall through
      }
    }
    await navigator.clipboard?.writeText(text);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7355]">Tu diagnóstico personalizado</p>
        <h1 className="mt-2 font-serif text-4xl text-[#1a1510]">Resumen de sesión</h1>
      </div>

      <AsesoraBadge note="Tu informe: forma, color y el detalle de pelo, gafas y pendientes." />

      {portrait ? (
        <StudioMirror
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          mode="cartulina"
          fabrics={[{ color: accent }]}
          faceShape={profile.faceShape}
        />
      ) : null}

      <article
        ref={cardRef}
        className="overflow-hidden rounded-[1.75rem] border border-[#e6dccb] bg-[linear-gradient(180deg,#fffaf3_0%,#f4eee4_100%)] shadow-[0_20px_60px_rgba(60,40,20,0.12)]"
      >
        <header className="border-b border-[#e6dccb] px-6 py-6 sm:px-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#8a7355]">Queens Studio</p>
          <h2 className="mt-2 font-serif text-3xl text-[#1a1510]">Consulta de imagen</h2>
          <p className="mt-2 text-sm text-[#5c4c38]">Colorimetría y visagismo · sesión individual</p>
        </header>

        <div className="space-y-8 px-6 py-7 sm:px-8">
          {sheet.face ? (
            <section className="space-y-3">
              <SectionLabel>Forma del rostro</SectionLabel>
              <h3 className="font-serif text-2xl text-[#1a1510]">{sheet.face.name}</h3>
              <p className="text-[#3d3226]">{sheet.face.summary}</p>
            </section>
          ) : null}

          {sheet.season ? (
            <section className="space-y-3">
              <SectionLabel>Estación y subtono</SectionLabel>
              <h3 className="font-serif text-3xl text-[#1a1510]">{sheet.season.name}</h3>
              <p className="text-sm text-[#8a7355]">
                {sheet.season.family} · subtono {sheet.season.undertone === "Cálida" ? "cálido" : "frío"}
                {profile.colorimetry
                  ? ` · nivel ${levelLabel(profile.colorimetry.family, profile.colorimetry.depth)}`
                  : ""}
              </p>
              {profile.colorimetry ? (
                <p className="text-sm text-[#5c4c38]">{colorimetryChoices(profile.colorimetry)}</p>
              ) : null}
              <p className="text-[#3d3226]">{sheet.season.summary}</p>
            </section>
          ) : null}

          {sheet.season ? (
            <section className="space-y-3">
              <SectionLabel>Paleta de colores</SectionLabel>
              <p className="text-sm text-[#5c4c38]">Colores que te iluminan (integrados)</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {sheet.season.palette.map((color) => (
                  <div key={color.hex} className="overflow-hidden rounded-xl border border-[#e6dccb] bg-white">
                    <div className="h-14" style={{ backgroundColor: color.hex }} />
                    <p className="px-2 py-1.5 text-xs text-[#3d3226]">{color.name}</p>
                  </div>
                ))}
              </div>
              <Advice title="Colores a evitar" items={sheet.season.avoid} />
              <p className="text-sm text-[#3d3226]">
                <span className="font-medium">Metales. </span>
                {sheet.season.metals}
              </p>
            </section>
          ) : null}

          {portrait ? (
            <section className="space-y-3">
              <SectionLabel>Asimetría</SectionLabel>
              <p className="text-[#3d3226]">
                {asymmetryNote(
                  portrait.landmarks,
                  portrait.width,
                  portrait.height,
                  profile.asymmetry ? profile.asymmetry.x * portrait.width : undefined
                )}
              </p>
            </section>
          ) : null}

          {sheet.face ? (
            <section className="space-y-3">
              <SectionLabel>Cortes de pelo</SectionLabel>
              {isHaircut(profile.haircut) ? (
                <p className="text-[#3d3226]">
                  Corte elegido: {haircuts[profile.haircut].name}. {haircuts[profile.haircut].note}
                </p>
              ) : null}
              <p className="text-[#3d3226]">{sheet.face.hair.intro}</p>
              <Advice title="Qué te favorece" items={sheet.face.hair.suits} />
              <Advice title="Qué evitar" items={sheet.face.hair.avoid} />
            </section>
          ) : null}

          {hairColor ? (
            <section className="space-y-3">
              <SectionLabel>Color de pelo y mechas</SectionLabel>
              {profile.hairColor ? (
                <p className="text-[#3d3226]">Color elegido: {profile.hairColor}.</p>
              ) : null}
              <p className="text-[#3d3226]">{hairColor.note}</p>
              <Advice title="Tonos que potencian ojos y piel" items={hairColor.suits} />
              <Advice title="Tonos a evitar" items={hairColor.avoid} />
            </section>
          ) : null}

          {sheet.face ? (
            <section className="space-y-3">
              <SectionLabel>Gafas de sol y accesorios</SectionLabel>
              {isGlassesStyle(profile.glassesStyle) ? (
                <p className="text-[#3d3226]">
                  Montura elegida: {glassesStyles.find((style) => style.id === profile.glassesStyle)?.name}.
                  {isAccessoryColor(profile.glassesColor)
                    ? ` Color: ${accessoryColors[profile.glassesColor].name.toLowerCase()}.`
                    : isMetal(profile.metal)
                      ? ` Metal: ${metals[profile.metal].name.toLowerCase()}.`
                      : ""}
                </p>
              ) : null}
              <p className="text-[#3d3226]">{sheet.face.glasses.intro}</p>
              <Advice title="Formas y tamaño" items={sheet.face.glasses.suits} />
              <Advice title="Mejor evitar" items={sheet.face.glasses.avoid} />
              {sheet.season ? (
                <p className="text-sm text-[#3d3226]">
                  Para tu estación, prioriza {sheet.season.undertone === "Cálida" ? "oro y metales cálidos" : "plata y metales fríos"}.
                </p>
              ) : null}
            </section>
          ) : null}

          {sheet.face ? (
            <section className="space-y-3">
              <SectionLabel>Pendientes</SectionLabel>
              {isEarring(profile.earring) ? (
                <p className="text-[#3d3226]">
                  Pendiente elegido: {earrings[profile.earring].name}. {earrings[profile.earring].note}
                  {isAccessoryColor(profile.earringColor)
                    ? ` En ${accessoryColors[profile.earringColor].name.toLowerCase()}.`
                    : isMetal(profile.metal)
                      ? ` En ${metals[profile.metal].name.toLowerCase()}.`
                      : ""}
                </p>
              ) : null}
              <p className="text-[#3d3226]">{sheet.face.earrings.intro}</p>
              <Advice title="Qué te favorece" items={sheet.face.earrings.suits} />
              <Advice title="Qué evitar" items={sheet.face.earrings.avoid} />
            </section>
          ) : null}
        </div>
      </article>

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" className="border-[#b59a6a]" onClick={() => void share()}>
          Compartir resumen
        </Button>
        {loggedIn ? (
          <Button type="button" className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]" onClick={onSave} disabled={saving}>
            {saving ? "Guardando…" : "Guardar en mi cuenta"}
          </Button>
        ) : (
          <Button asChild className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]">
            <Link href="/registro">Crear cuenta y guardar</Link>
          </Button>
        )}
        <Button asChild variant="ghost">
          <Link href="/ficha">Abrir mi ficha</Link>
        </Button>
      </div>
      {note ? <p className="text-sm text-[#5c4c38]">{note}</p> : null}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] uppercase tracking-[0.2em] text-[#8a7355]">{children}</p>;
}

function Advice({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-[#1a1510]">{title}</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#5c4c38]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
