"use client";

import { useCallback, useEffect, useState } from "react";
import AsymmetryStep from "@/components/sesion/asymmetry-step";
import ColorimetryStudio from "@/components/sesion/colorimetry-studio";
import HairColorStudio from "@/components/sesion/hair-color-studio";
import DossierCard from "@/components/sesion/dossier-card";
import EarringStudio from "@/components/sesion/earring-studio";
import FaceShapeStep from "@/components/sesion/face-shape-step";
import GlassesStudio from "@/components/sesion/glasses-studio";
import HaircutStudio from "@/components/sesion/haircut-studio";
import WelcomeStep from "@/components/sesion/welcome-step";
import { isAccessoryColor, type AccessoryColorId } from "@/lib/style/accessory-color";
import { isEarring, isMetal, type EarringId, type MetalId } from "@/lib/style/earrings";
import { isHaircut, type HaircutId } from "@/lib/style/haircuts";
import { isGlassesStyle, type GlassesStyleId } from "@/lib/vision/glasses";
import { emptyDraft, loadDraft, saveDraft, type StyleDraft } from "@/lib/draft";
import { saveProfile } from "@/lib/save-profile";
import type { SeasonReading } from "@/lib/style/color";
import type { FaceShapeId } from "@/lib/style/types";
import { clearPortrait, loadPortrait, type PortraitRecord } from "@/lib/vision/portrait";

// Pasos: 0 foto · 1 forma · 2 colorimetría · 3 asimetría · 4 corte · 5 color de pelo · 6 pendientes · 7 gafas · 8 informe
export default function SessionWizard() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<StyleDraft>(emptyDraft);
  const [portrait, setPortrait] = useState<PortraitRecord | null>(null);
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    setDraft(loadDraft());
    loadPortrait()
      .then((record) => setPortrait(record))
      .catch(() => setPortrait(null))
      .finally(() => setReady(true));
    fetch("/api/auth/yo")
      .then((response) => response.json())
      .then((data) => setLoggedIn(Boolean(data.user)))
      .catch(() => setLoggedIn(false));
  }, []);

  const onPortrait = useCallback((record: PortraitRecord) => {
    setPortrait(record);
  }, []);

  function update(partial: Partial<StyleDraft>) {
    setDraft((current) => saveDraft({ ...current, ...partial }));
  }

  async function retake() {
    await clearPortrait().catch(() => undefined);
    setPortrait(null);
    update({
      faceShape: null,
      season: null,
      skinAgrees: null,
      colorimetry: null,
      asymmetry: null,
      haircut: null,
      hairPose: null,
      hairColor: null,
      earring: null,
      earringColor: null,
      earringPose: null,
      metal: null,
      glassesStyle: null,
      glassesColor: null,
      glassesPose: null,
    });
    setStep(0);
  }

  async function save() {
    setSaving(true);
    setNote("");
    try {
      await saveProfile(draft);
      setNote("Diagnóstico guardado en tu cuenta.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center text-sm text-[#8a7355]">
        Abriendo el estudio…
      </div>
    );
  }

  const faceShape = draft.faceShape;
  const season = draft.season;

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgba(255,255,255,0.7),transparent_50%),linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_48%,#f4eee4_100%)]" />

      {step === 1 && portrait ? (
        <FaceShapeStep
          portrait={portrait}
          value={faceShape}
          onRetake={() => void retake()}
          onConfirm={(nextShape: FaceShapeId) => {
            update({ faceShape: nextShape });
            setStep(2);
          }}
        />
      ) : null}

      {step === 2 && portrait ? (
        <ColorimetryStudio
          portrait={portrait}
          faceShape={faceShape}
          onBack={() => setStep(1)}
          onDone={(reading: SeasonReading) => {
            update({
              season: reading.id,
              skinAgrees: reading.skinAgrees,
              colorimetry: reading.colorimetry ?? null,
            });
            setStep(3);
          }}
        />
      ) : null}

      {step === 3 && portrait ? (
        <AsymmetryStep
          portrait={portrait}
          axis={draft.asymmetry}
          onAxisChange={(asymmetry) => update({ asymmetry })}
          onBack={() => setStep(2)}
          onDone={() => setStep(4)}
        />
      ) : null}

      {step === 4 && portrait && faceShape ? (
        <HaircutStudio
          portrait={portrait}
          faceShape={faceShape}
          value={isHaircut(draft.haircut) ? draft.haircut : null}
          poseValue={draft.hairPose}
          onBack={() => setStep(3)}
          onPoseChange={(hairPose) => update({ hairPose })}
          onConfirm={(haircut: HaircutId, hairPose) => {
            update({ haircut, hairPose });
            setStep(5);
          }}
        />
      ) : null}

      {step === 5 && portrait && season ? (
        <HairColorStudio
          portrait={portrait}
          season={season}
          colorimetry={draft.colorimetry}
          haircut={isHaircut(draft.haircut) ? draft.haircut : null}
          poseValue={draft.hairPose}
          value={draft.hairColor}
          onBack={() => setStep(4)}
          onPoseChange={(hairPose) => update({ hairPose })}
          onConfirm={(hairColor, hairPose) => {
            update({ hairColor, hairPose });
            setStep(6);
          }}
        />
      ) : null}

      {step === 6 && portrait && faceShape && season ? (
        <EarringStudio
          portrait={portrait}
          faceShape={faceShape}
          season={season}
          value={isEarring(draft.earring) ? draft.earring : null}
          colorValue={isAccessoryColor(draft.earringColor) ? draft.earringColor : null}
          poseValue={draft.earringPose}
          onBack={() => setStep(5)}
          onPoseChange={(earringPose) => update({ earringPose })}
          onConfirm={(earring: EarringId, earringColor: AccessoryColorId, earringPose) => {
            update({
              earring,
              earringColor,
              earringPose,
              metal: earringColor === "plata" || earringColor === "dorado" ? earringColor : draft.metal,
            });
            setStep(7);
          }}
        />
      ) : null}

      {step === 7 && portrait && faceShape && season ? (
        <GlassesStudio
          portrait={portrait}
          faceShape={faceShape}
          season={season}
          value={isGlassesStyle(draft.glassesStyle) ? draft.glassesStyle : null}
          colorValue={isAccessoryColor(draft.glassesColor) ? draft.glassesColor : null}
          poseValue={draft.glassesPose}
          onBack={() => setStep(6)}
          onPoseChange={(glassesPose) => update({ glassesPose })}
          onConfirm={(glassesStyle: GlassesStyleId, glassesColor: AccessoryColorId, glassesPose) => {
            update({ glassesStyle, glassesColor, glassesPose });
            setStep(8);
          }}
        />
      ) : null}

      {step === 0 || step === 8 || (step > 0 && !portrait) ? (
        <div className="relative mx-auto max-w-xl px-5 py-8 sm:py-12">
          {step === 0 ? (
            <WelcomeStep
              faceShape={draft.faceShape}
              onPortrait={onPortrait}
              onFaceShape={(nextShape: FaceShapeId) => update({ faceShape: nextShape })}
              onContinue={() => setStep(1)}
            />
          ) : null}

          {step === 8 ? (
            <DossierCard
              profile={draft}
              portrait={portrait}
              loggedIn={loggedIn}
              saving={saving}
              note={note}
              onSave={() => void save()}
            />
          ) : null}

          {step > 0 && !portrait ? (
            <div className="rounded-3xl border border-[#e6dccb] bg-[#fffaf3] p-6 text-center">
              <p className="text-[#5c4c38]">Necesitamos tu espejo para seguir.</p>
              <button type="button" className="mt-3 text-sm underline" onClick={() => setStep(0)}>
                Volver a la bienvenida
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
