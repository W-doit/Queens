"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import StyleSheet from "@/components/ficha/style-sheet";
import { clearDraft, loadDraft, type StyleDraft } from "@/lib/draft";
import { saveProfile } from "@/lib/save-profile";
import { isBodyShape, isFaceShape, isSeason, type StyleProfile } from "@/lib/style";

type SavedProfile = {
  faceShape: string | null;
  season: string | null;
  bodyShape: string | null;
  skinAgrees: boolean | null;
};

export default function FichaView({
  accountName,
  saved,
}: {
  accountName: string | null;
  saved: SavedProfile | null;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<StyleDraft | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    setDraft(loadDraft());
  }, []);

  const savedProfile: StyleProfile | null = saved
    ? {
        faceShape: isFaceShape(saved.faceShape) ? saved.faceShape : null,
        season: isSeason(saved.season) ? saved.season : null,
        bodyShape: isBodyShape(saved.bodyShape) ? saved.bodyShape : null,
        skinAgrees: saved.skinAgrees,
        colorimetry: null,
      }
    : null;

  const draftHasResult = Boolean(draft && (draft.faceShape || draft.season || draft.bodyShape));
  const savedHasResult = Boolean(savedProfile && (savedProfile.faceShape || savedProfile.season || savedProfile.bodyShape));
  const profile = draftHasResult ? draft : savedHasResult ? savedProfile : draft;

  async function keepDraft() {
    if (!draft) return;
    setNote("");
    try {
      await saveProfile(draft);
      setNote("Ficha guardada en tu cuenta.");
      router.refresh();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "No se pudo guardar.");
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">
        {accountName ? `Ficha de ${accountName}` : "Ficha en este teléfono"}
      </p>
      <h1 className="mt-2 font-serif text-5xl text-neutral-950">Tu estilo</h1>
      <div className="mt-10">
        {profile ? <StyleSheet profile={profile} /> : null}
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/sesion">{savedHasResult || draftHasResult ? "Repetir la cita" : "Empezar la cita"}</Link>
        </Button>
        {accountName && draftHasResult ? (
          <Button type="button" variant="outline" onClick={keepDraft}>
            Guardar esta cita
          </Button>
        ) : null}
        {!accountName && draftHasResult ? (
          <Button asChild variant="outline">
            <Link href="/registro">Crear cuenta y guardar</Link>
          </Button>
        ) : null}
        {draftHasResult ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              void clearDraft().then(() => {
                setDraft(loadDraft());
                setNote("Borrada la cita de este teléfono. La cuenta, si la tenías guardada, sigue igual.");
              });
            }}
          >
            Borrar la cita de este teléfono
          </Button>
        ) : null}
      </div>
      {note ? <p className="mt-4 text-sm text-neutral-700">{note}</p> : null}
    </div>
  );
}
