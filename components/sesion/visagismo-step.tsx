"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import StudioMirror from "@/components/sesion/studio-mirror";
import { faceShapes, type FaceShapeId } from "@/lib/style";
import { toPixels } from "@/lib/vision/landmarks";
import { type PortraitRecord } from "@/lib/vision/portrait";
import { rankFaceShapes, TEMPLATES } from "@/lib/vision/shape-fit";

const guideNotes = [
  "Los tercios del rostro: frente, nariz y mentón. Si uno domina, equilibramos con el peinado y la montura.",
  "El punto más ancho marca si tu forma es ovalada, redonda o angular.",
  "La línea de la mandíbula y el mentón definen el contorno. La usamos para decidir largos y flequillos.",
  "El eje vertical mira la asimetría natural: casi nadie es perfecto; buscamos armonía, no simetría estricta.",
  "La marca hacia la clavícula indica un largo de pelo corto-medio que suele favorecer sin tapar el cuello.",
];

export default function VisagismoStep({
  portrait,
  value,
  onChange,
  onDone,
  onBack,
}: {
  portrait: PortraitRecord;
  value: FaceShapeId | null;
  onChange: (id: FaceShapeId) => void;
  onDone: () => void;
  onBack: () => void;
}) {
  const [best, setBest] = useState<FaceShapeId | null>(value);
  const [ranking, setRanking] = useState<FaceShapeId[]>([]);
  const [noteIndex, setNoteIndex] = useState(0);

  useEffect(() => {
    const pixels = toPixels(portrait.landmarks, portrait.width, portrait.height);
    const fit = rankFaceShapes(pixels, portrait.landmarks, portrait.width, portrait.height);
    setRanking(fit.ranking.map((item) => item.id));
    if (!value) {
      setBest(fit.best);
      onChange(fit.best);
    } else {
      setBest(value);
    }
    // Solo al montar / cambiar retrato
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait]);

  const face = best ? faceShapes[best] : null;
  const note = useMemo(() => {
    if (!face) return guideNotes[noteIndex % guideNotes.length];
    if (noteIndex === 0) return `Veo un rostro ${face.name.toLowerCase()}. ${guideNotes[0]}`;
    return guideNotes[noteIndex % guideNotes.length];
  }, [face, noteIndex]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7355]">Visagismo</p>
        <h1 className="mt-2 font-serif text-4xl text-[#1a1510]">Forma y asimetría</h1>
      </div>

      <AsesoraBadge
        note={
          face
            ? `Partimos de un rostro ${face.name.toLowerCase()}. ${note}`
            : note
        }
      />

      <div className="flex flex-wrap gap-2">
        {guideNotes.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setNoteIndex(i)}
            className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.12em] ${
              noteIndex === i ? "bg-[#1a1510] text-[#f7f0e4]" : "border border-[#d8c4a0] text-[#5c4c38]"
            }`}
          >
            Guía {i + 1}
          </button>
        ))}
      </div>

      <StudioMirror
        imageDataUrl={portrait.imageDataUrl}
        width={portrait.width}
        height={portrait.height}
        landmarks={portrait.landmarks}
        mode="visagismo"
      />

      {face ? (
        <div className="space-y-4 rounded-3xl border border-[#e6dccb] bg-[#fffaf3] p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7355]">Lectura del rostro</p>
          <h2 className="font-serif text-3xl text-[#1a1510]">{face.name}</h2>
          <p className="text-[#3d3226]">{face.summary}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-[#5c4c38]">
            {face.signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <p className="mb-2 text-xs uppercase tracking-[0.16em] text-[#8a7355]">¿No encaja del todo?</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(ranking.length ? ranking : (Object.keys(TEMPLATES) as FaceShapeId[])).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setBest(id);
                onChange(id);
              }}
              className={`rounded-2xl border px-3 py-3 text-left ${
                best === id ? "border-[#1a1510] bg-white" : "border-[#e6dccb] bg-[#fffaf3]/70"
              }`}
            >
              <span className="font-serif text-lg">{faceShapes[id].name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={onBack}>
          Atrás
        </Button>
        <Button
          type="button"
          className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]"
          disabled={!best}
          onClick={onDone}
        >
          Ver mi diagnóstico
        </Button>
      </div>
    </div>
  );
}
