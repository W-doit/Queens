"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import AsesoraBadge from "@/components/sesion/asesora-badge";
import { ShapeGuideOverlay, ShapeSidebar } from "@/components/sesion/shape-guide-overlay";
import StudioMirror from "@/components/sesion/studio-mirror";
import { faceShapes, type FaceShapeId } from "@/lib/style";
import { detectOnImage, detectOnVideo } from "@/lib/vision/landmarker";
import { faceIsFrontal, type Landmark } from "@/lib/vision/landmarks";
import { defaultOverlayPose, type OverlayPose } from "@/lib/vision/overlay-pose";
import {
  canvasFromVideo,
  loadPortrait,
  mirrorLandmarks,
  savePortrait,
  type PortraitRecord,
} from "@/lib/vision/portrait";

type Phase = "idle" | "camera" | "analyzing" | "shape" | "ready";

export default function WelcomeStep({
  faceShape,
  onPortrait,
  onFaceShape,
  onContinue,
}: {
  faceShape: FaceShapeId | null;
  onPortrait: (portrait: PortraitRecord) => void;
  onFaceShape: (id: FaceShapeId) => void;
  onContinue: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraFileRef = useRef<HTMLInputElement>(null);
  const liveLandmarksRef = useRef<Landmark[] | null>(null);
  const capturingRef = useRef(false);
  const shapeRef = useRef<FaceShapeId | null>(faceShape);

  const [phase, setPhase] = useState<Phase>("idle");
  const [secure, setSecure] = useState(true);
  const [status, setStatus] = useState("Elige la forma que encaja y toma la foto.");
  const [portrait, setPortrait] = useState<PortraitRecord | null>(null);
  const [faceReady, setFaceReady] = useState(false);
  const [selectedShape, setSelectedShape] = useState<FaceShapeId | null>(faceShape);
  const [videoSize, setVideoSize] = useState({ width: 720, height: 960 });
  const [liveLandmarks, setLiveLandmarks] = useState<Landmark[] | null>(null);
  const [guidePose, setGuidePose] = useState<OverlayPose>(defaultOverlayPose);

  useEffect(() => {
    shapeRef.current = selectedShape;
  }, [selectedShape]);

  useEffect(() => {
    const ok = typeof window !== "undefined" && window.isSecureContext;
    setSecure(ok);
    if (!ok) setStatus("Sin HTTPS, Tomar foto abre la cámara del teléfono.");
    let active = true;
    loadPortrait()
      .then((record) => {
        if (!active || !record) return;
        setPortrait(record);
        onPortrait(record);
        setPhase("ready");
      })
      .catch(() => undefined);
    return () => {
      active = false;
      stopRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onPortrait]);

  function pickShape(id: FaceShapeId) {
    setSelectedShape(id);
    onFaceShape(id);
    setGuidePose(defaultOverlayPose);
    setStatus(
      `Forma ${faceShapes[id].name.toLowerCase()}. Arrástrala, usa +/− y pulsa Tomar foto.`
    );
  }

  function stopCamera() {
    stopRef.current?.();
    stopRef.current = null;
  }

  async function openCamera() {
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setStatus("Safari bloquea la cámara en directo sin HTTPS. Usa la cámara del teléfono.");
      cameraFileRef.current?.click();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("Este navegador no permite la cámara en directo.");
      cameraFileRef.current?.click();
      return;
    }
    stopCamera();
    setPhase("camera");
    setFaceReady(false);
    liveLandmarksRef.current = null;
    setLiveLandmarks(null);
    capturingRef.current = false;
    setStatus(
      selectedShape
        ? `Forma ${faceShapes[selectedShape].name.toLowerCase()}. Encaja y pulsa Tomar foto.`
        : "Elige una forma a la derecha y encaja tu cara."
    );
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
      if (video.videoWidth && video.videoHeight) {
        setVideoSize({ width: video.videoWidth, height: video.videoHeight });
      }

      let frame = 0;
      let alive = true;
      let lastTime = -1;

      const loop = async () => {
        if (!alive) return;
        frame = requestAnimationFrame(() => {
          void loop();
        });
        if (capturingRef.current || video.readyState < 2 || video.currentTime === lastTime) return;
        lastTime = video.currentTime;
        try {
          if (video.videoWidth && video.videoHeight) {
            setVideoSize((prev) =>
              prev.width === video.videoWidth && prev.height === video.videoHeight
                ? prev
                : { width: video.videoWidth, height: video.videoHeight }
            );
          }
          const result = await detectOnVideo(video, performance.now());
          const landmarks = result.faceLandmarks?.[0] as Landmark[] | undefined;
          if (landmarks && faceIsFrontal(landmarks)) {
            liveLandmarksRef.current = landmarks;
            setLiveLandmarks(landmarks);
            setFaceReady(true);
            setStatus(
              shapeRef.current
                ? "Si la forma encaja bien, pulsa Tomar foto."
                : "Elige la forma que mejor te encaja a la derecha."
            );
          } else {
            liveLandmarksRef.current = landmarks ?? null;
            setLiveLandmarks(landmarks ?? null);
            setFaceReady(false);
            setStatus(landmarks ? "Centra la cara y mira de frente." : "Buscando tu cara…");
          }
        } catch {
          // model warming up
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
      setStatus("No se pudo abrir la cámara. Prueba Subir foto.");
    }
  }

  async function captureLive() {
    if (capturingRef.current) return;
    const video = videoRef.current;
    if (!video || phase !== "camera") return;
    capturingRef.current = true;
    setStatus("Capturando…");

    try {
      let landmarks = liveLandmarksRef.current;
      if (!landmarks) {
        const result = await detectOnVideo(video, performance.now());
        landmarks = (result.faceLandmarks?.[0] as Landmark[] | undefined) ?? null;
      }
      if (!landmarks) {
        capturingRef.current = false;
        setStatus("No encontramos la cara. Encájala e inténtalo de nuevo.");
        return;
      }
      const canvas = canvasFromVideo(video, true);
      const mirrored = mirrorLandmarks(landmarks);
      await freezeFromCanvas(canvas, mirrored, true, shapeRef.current);
    } catch {
      capturingRef.current = false;
      setStatus("No se pudo capturar. Prueba otra vez.");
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
        setStatus("No encontramos una cara clara. Prueba otra foto de frente, con buena luz.");
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(image, 0, 0);
      await freezeFromCanvas(canvas, landmarks, false, selectedShape);
    } catch {
      setPhase("idle");
      setStatus("No se pudo leer esa imagen. Prueba con otra foto.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function freezeFromCanvas(
    canvas: HTMLCanvasElement,
    landmarks: Landmark[],
    mirrored: boolean,
    shape: FaceShapeId | null
  ) {
    stopCamera();
    setPhase("analyzing");
    setStatus("Fijando tu espejo…");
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
    onPortrait(record);
    capturingRef.current = false;

    if (shape) {
      onFaceShape(shape);
      setSelectedShape(shape);
    }
    setStatus("Foto guardada.");
    onContinue();
  }

  function confirmShape() {
    if (!selectedShape || !portrait) {
      setStatus("Elige una forma para continuar.");
      return;
    }
    onFaceShape(selectedShape);
    setPhase("ready");
  }

  if (portrait && phase === "shape") {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7355]">Forma del rostro</p>
          <h1 className="mt-2 font-serif text-4xl text-[#1a1510]">¿Cuál encaja mejor?</h1>
        </div>
        <AsesoraBadge note="Compara las siluetas con tu cara. Cuando coincida el contorno, confirmamos y seguimos." />
        <div className="relative">
          <StudioMirror
            imageDataUrl={portrait.imageDataUrl}
            width={portrait.width}
            height={portrait.height}
            landmarks={portrait.landmarks}
            mode="clean"
          />
          <div className="absolute inset-[18px] overflow-hidden rounded-[1.45rem]">
            <ShapeGuideOverlay
              width={portrait.width}
              height={portrait.height}
              landmarks={portrait.landmarks}
              shape={selectedShape}
              pose={guidePose}
              onPoseChange={setGuidePose}
            />
            <ShapeSidebar value={selectedShape} onChange={pickShape} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]"
            disabled={!selectedShape}
            onClick={confirmShape}
          >
            Confirmar forma
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-[#b59a6a]"
            onClick={() => {
              setPortrait(null);
              setPhase("idle");
              setStatus("Elige la forma que encaja y toma la foto.");
            }}
          >
            Otra foto
          </Button>
        </div>
      </div>
    );
  }

  if (portrait && phase === "ready") {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7355]">Bienvenida al estudio</p>
          <h1 className="mt-2 font-serif text-4xl text-[#1a1510]">Tu espejo está listo</h1>
        </div>
        <AsesoraBadge
          note={
            "Foto guardada. Primero la forma del rostro, para encajar la cartulina y la tela."
          }
        />
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]"
            onClick={onContinue}
          >
            Empezar
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-[#b59a6a]"
            onClick={() => {
              setPortrait(null);
              setPhase("idle");
              setStatus("Elige la forma que encaja y toma la foto.");
            }}
          >
            Otra foto
          </Button>
        </div>
        <StudioMirror
          imageDataUrl={portrait.imageDataUrl}
          width={portrait.width}
          height={portrait.height}
          landmarks={portrait.landmarks}
          mode="clean"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a7355]">Bienvenida al estudio</p>
        <h1 className="mt-2 font-serif text-4xl text-[#1a1510]">Siéntate frente al espejo</h1>
        <p className="mt-3 text-[#5c4c38]">
          Toma la foto de frente, o sube una imagen con buena luz. Después miramos la forma.
        </p>
      </div>

      <AsesoraBadge note={status} />

      <div className="relative">
        <div className="absolute -inset-[10px] rounded-[2.4rem] bg-[linear-gradient(145deg,#f3e7d4,#c4a574_40%,#7a6244_78%,#3d3226)] opacity-95" />
        <div className="relative overflow-hidden rounded-[1.9rem] border border-[#efe3d0]/50 bg-[#17120e] p-2 shadow-[0_28px_80px_rgba(60,40,20,0.28)]">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[1.45rem]">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover object-[center_18%] ${phase === "camera" ? "scale-x-[-1]" : "hidden"}`}
            />
            {phase === "camera" ? (
              <>
                <ShapeGuideOverlay
                  width={videoSize.width}
                  height={videoSize.height}
                  landmarks={liveLandmarks}
                  shape={selectedShape}
                  mirrored
                  pose={guidePose}
                  onPoseChange={setGuidePose}
                />
                <ShapeSidebar value={selectedShape} onChange={pickShape} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-4 pb-4 pt-14 text-white">
                  <p className="mb-3 text-center text-sm">{status}</p>
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void captureLive()}
                      className={`flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-white bg-white/15 shadow-lg backdrop-blur-sm transition active:scale-95 ${
                        faceReady ? "ring-2 ring-[#f4e6c8]" : ""
                      }`}
                      aria-label="Tomar foto"
                    >
                      <span className="h-12 w-12 rounded-full bg-white" />
                    </button>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/80">Tomar foto</p>
                    <button
                      type="button"
                      className="text-xs underline opacity-80"
                      onClick={() => {
                        stopCamera();
                        setPhase("idle");
                        setFaceReady(false);
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 bg-[linear-gradient(160deg,#2a221c_0%,#4a3a2c_40%,#1a1510_100%)] px-6 text-center text-[#f7f0e4]">
                <p className="max-w-xs text-sm text-[#ead9b4]/90">
                  {phase === "analyzing" ? status : "Una foto de frente, con la cara bien iluminada."}
                </p>
                <div className="flex w-full max-w-xs flex-col gap-3">
                  <Button type="button" className="bg-[#f7f0e4] text-[#1a1510] hover:bg-white" onClick={() => void openCamera()}>
                    Tomar foto
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
                    Subir foto
                  </Button>
                  {!secure ? (
                    <p className="text-xs text-[#ead9b4]/70">
                      Sin HTTPS, Tomar foto abre la cámara del teléfono.
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </div>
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
