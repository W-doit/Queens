"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { OverlayControls } from "@/components/sesion/draggable-layer";
import PortraitStage from "@/components/sesion/portrait-stage";
import { faceShapes, type FaceShapeId } from "@/lib/style";
import { detectOnImage, detectOnVideo } from "@/lib/vision/landmarker";
import { faceIsFrontal, toPixels, type Landmark } from "@/lib/vision/landmarks";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import {
  canvasFromVideo,
  loadPortrait,
  mirrorLandmarks,
  savePortrait,
  type PortraitRecord,
} from "@/lib/vision/portrait";
import { morphRadii, rankFaceShapes, TEMPLATES } from "@/lib/vision/shape-fit";

type Phase = "idle" | "camera" | "analyzing" | "morph" | "confirm";

export default function FaceStep({
  value,
  onChange,
  onPortrait,
}: {
  value: FaceShapeId | null;
  onChange: (id: FaceShapeId) => void;
  onPortrait?: (portrait: PortraitRecord) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraFileRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [secure, setSecure] = useState(true);
  const [status, setStatus] = useState("La foto se queda en el teléfono. No la subimos.");
  const [portrait, setPortrait] = useState<PortraitRecord | null>(null);
  const [guideRadii, setGuideRadii] = useState<number[] | null>(null);
  const [morphLabel, setMorphLabel] = useState("Buscando la forma…");
  const [ranking, setRanking] = useState<FaceShapeId[]>([]);
  const [best, setBest] = useState<FaceShapeId | null>(value);
  const [guidePose, setGuidePose] = useState<OverlayPose>(defaultOverlayPose);

  useEffect(() => {
    const ok = typeof window !== "undefined" && window.isSecureContext;
    setSecure(ok);
    if (!ok) {
      setStatus("En el iPhone usa Tomar foto o Galería. La cámara en directo pide HTTPS.");
    }
    let active = true;
    loadPortrait()
      .then((record) => {
        if (!active || !record) return;
        setPortrait(record);
        onPortrait?.(record);
        if (value) {
          setBest(value);
          setGuideRadii(TEMPLATES[value]);
          setMorphLabel(`Forma: ${faceShapes[value].name}`);
          setPhase("confirm");
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
      stopRef.current?.();
    };
  }, [value, onPortrait]);

  function stopCamera() {
    stopRef.current?.();
    stopRef.current = null;
  }

  async function openCamera() {
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setStatus("Safari bloquea la cámara en directo sin HTTPS. Usa Tomar foto: abre la cámara, haces la foto y la analizamos.");
      cameraFileRef.current?.click();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("Este navegador no permite la cámara en directo. Usa Tomar foto.");
      cameraFileRef.current?.click();
      return;
    }
    stopCamera();
    setPhase("camera");
    setStatus("Coloca la cara en el óvalo…");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 900 }, height: { ideal: 1200 } },
        audio: false,
      });
      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      video.srcObject = stream;
      await video.play();

      let frame = 0;
      let alive = true;
      let stable = 0;
      let lastTime = -1;

      const loop = async () => {
        if (!alive) return;
        frame = requestAnimationFrame(() => {
          void loop();
        });
        if (video.readyState < 2 || video.currentTime === lastTime) return;
        lastTime = video.currentTime;
        try {
          const result = await detectOnVideo(video, performance.now());
          const landmarks = result.faceLandmarks?.[0] as Landmark[] | undefined;
          if (landmarks && faceIsFrontal(landmarks)) {
            stable += 1;
            setStatus(stable > 18 ? "Perfecto. Capturando…" : "Quédate quieta…");
            if (stable > 18) {
              alive = false;
              cancelAnimationFrame(frame);
              const canvas = canvasFromVideo(video, true);
              const mirrored = mirrorLandmarks(landmarks);
              stream.getTracks().forEach((track) => track.stop());
              video.srcObject = null;
              await freezeFromCanvas(canvas, mirrored, true);
            }
          } else {
            stable = 0;
            setStatus(landmarks ? "Centra la cara y mira de frente." : "Buscando tu cara…");
          }
        } catch {
          // keep looping while the model warms up
        }
      };
      frame = requestAnimationFrame(() => {
        void loop();
      });
      stopRef.current = () => {
        alive = false;
        cancelAnimationFrame(frame);
        stream.getTracks().forEach((track) => track.stop());
        if (video.srcObject) video.srcObject = null;
      };
    } catch {
      setPhase("idle");
      setStatus("No se pudo abrir la cámara en directo. Usa Tomar foto o elige una de la galería.");
    }
  }

  async function onFile(file: File) {
    setPhase("analyzing");
    setStatus("Leyendo tu foto…");
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      const result = await detectOnImage(image);
      const landmarks = result.faceLandmarks?.[0] as Landmark[] | undefined;
      if (!landmarks) {
        setPhase("idle");
        setStatus("No encontramos una cara clara. Prueba otra foto de frente.");
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(image, 0, 0);
      await freezeFromCanvas(canvas, landmarks, false);
    } catch {
      setPhase("idle");
      setStatus("No se pudo leer esa imagen. Prueba con otra foto.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function freezeFromCanvas(canvas: HTMLCanvasElement, landmarks: Landmark[], mirrored: boolean) {
    stopCamera();
    setPhase("analyzing");
    setStatus("Fijando el rostro…");
    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const record: PortraitRecord = {
      imageDataUrl,
      width: canvas.width,
      height: canvas.height,
      landmarks,
      mirrored,
      createdAt: new Date().toISOString(),
    };
    await savePortrait(record);
    setPortrait(record);
    onPortrait?.(record);

    const pixels = toPixels(landmarks, canvas.width, canvas.height);
    const fit = rankFaceShapes(pixels, landmarks, canvas.width, canvas.height);
    setRanking(fit.ranking.map((item) => item.id));
    setBest(fit.best);
    setPhase("morph");
    await animateMorph(fit.ranking.map((item) => item.id), fit.best);
  }

  async function animateMorph(order: FaceShapeId[], winner: FaceShapeId) {
    const sequence = [...order].reverse();
    let current = TEMPLATES[sequence[0]];
    setGuideRadii(current);
    for (let i = 0; i < sequence.length; i++) {
      const nextId = sequence[i];
      const target = TEMPLATES[nextId];
      setMorphLabel(
        i === sequence.length - 1
          ? `Encaja: ${faceShapes[nextId].name}`
          : `Probando ${faceShapes[nextId].name.toLowerCase()}…`
      );
      const steps = 14;
      for (let s = 1; s <= steps; s++) {
        setGuideRadii(morphRadii(current, target, s / steps));
        await wait(28);
      }
      current = target;
      await wait(160);
    }
    setGuideRadii(TEMPLATES[winner]);
    setMorphLabel(`Forma: ${faceShapes[winner].name}`);
    onChange(winner);
    setPhase("confirm");
  }

  function confirm(id: FaceShapeId) {
    setBest(id);
    setGuideRadii(TEMPLATES[id]);
    onChange(id);
    setPhase("confirm");
  }

  if (portrait && (phase === "morph" || phase === "confirm" || phase === "analyzing")) {
    return (
      <div className="space-y-6">
        <div>
        <h1 className="font-serif text-4xl text-neutral-950">Espejo fijo</h1>
        <p className="mt-3 text-neutral-600">
          Cara y busto, como sentada frente al espejo. La guía cambia de forma; luego la mueves hasta encajar.
        </p>
      </div>
        <PortraitStage
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          guideRadii={guideRadii}
          showOutline={phase === "confirm"}
          guidePose={guidePose}
          onGuidePose={setGuidePose}
          editable={phase === "confirm" ? "guide" : null}
        />
        {phase === "confirm" ? <OverlayControls pose={guidePose} onChange={setGuidePose} /> : null}
        <p className="text-center text-sm text-neutral-600">{morphLabel || status}</p>
        {phase === "confirm" && best ? (
          <div className="space-y-4">
            <div className="rounded-3xl bg-white p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Resultado</p>
              <h2 className="mt-1 font-serif text-3xl">{faceShapes[best].name}</h2>
              <p className="mt-2 text-sm text-neutral-600">{faceShapes[best].summary}</p>
            </div>
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">¿No encaja? Elige otra</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(ranking.length ? ranking : (Object.keys(faceShapes) as FaceShapeId[])).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => confirm(id)}
                  className={`rounded-2xl border px-3 py-3 text-left ${
                    best === id ? "border-neutral-950 bg-white" : "border-neutral-200 bg-white/70"
                  }`}
                >
                  <span className="font-serif text-lg">{faceShapes[id].name}</span>
                </button>
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => { setPortrait(null); setPhase("idle"); setGuideRadii(null); }}>
              Otra foto
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl text-neutral-950">Siéntate al espejo</h1>
        <p className="mt-3 text-neutral-600">
          Foto de frente con cara y escote/busto. Como en la silla del estudio, mirando al espejo.
        </p>
      </div>

      <div className="overflow-hidden rounded-[2rem] bg-neutral-950">
        <div className="relative aspect-[3/4] w-full">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover object-[center_20%] ${phase === "camera" ? "scale-x-[-1]" : "hidden"}`}
          />
          {phase === "camera" ? (
            <>
              <div className="pointer-events-none absolute inset-0 bg-black/45">
                <div className="absolute inset-x-[14%] top-[7%] bottom-[6%] rounded-[42%] border-2 border-white/90 bg-transparent shadow-[0_0_0_999px_rgba(0,0,0,0.45)]" />
                <div className="absolute inset-x-[22%] top-[12%] h-[36%] rounded-[50%] border border-dashed border-white/70" />
                <p className="absolute inset-x-0 top-[52%] text-center text-[11px] uppercase tracking-[0.2em] text-white/80">
                  Cara arriba · busto abajo
                </p>
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 text-white">
                <p className="text-sm">{status || "Cabeza arriba, hombros dentro del marco."}</p>
                <button type="button" className="mt-3 text-xs underline" onClick={() => { stopCamera(); setPhase("idle"); }}>
                  Cancelar
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-neutral-100">
              <p className="max-w-xs text-sm text-neutral-300">{status}</p>
              <div className="flex w-full max-w-xs flex-col gap-3">
                <Button type="button" onClick={() => cameraFileRef.current?.click()}>
                  Tomar foto
                </Button>
                <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
                  Galería
                </Button>
                {secure ? (
                  <Button type="button" variant="ghost" className="text-white" onClick={openCamera}>
                    Cámara en directo
                  </Button>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Abre la app en HTTPS para la cámara en directo. Mientras, Tomar foto funciona en el iPhone.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <input
        ref={cameraFileRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onFile(file);
          event.target.value = "";
        }}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onFile(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
