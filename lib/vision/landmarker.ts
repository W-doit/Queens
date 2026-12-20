import { FaceLandmarker, FilesetResolver, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

let filesetPromise: Promise<Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>> | null = null;
let imageLandmarker: FaceLandmarker | null = null;
let videoLandmarker: FaceLandmarker | null = null;

async function fileset() {
  if (!filesetPromise) filesetPromise = FilesetResolver.forVisionTasks(WASM);
  return filesetPromise;
}

async function create(mode: "IMAGE" | "VIDEO") {
  const vision = await fileset();
  const options = {
    baseOptions: { modelAssetPath: MODEL, delegate: "GPU" as const },
    runningMode: mode,
    numFaces: 1,
  };
  try {
    return await FaceLandmarker.createFromOptions(vision, options);
  } catch {
    return FaceLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { ...options.baseOptions, delegate: "CPU" },
    });
  }
}

export async function getVideoLandmarker() {
  if (videoLandmarker) return videoLandmarker;
  videoLandmarker = await create("VIDEO");
  return videoLandmarker;
}

export async function getImageLandmarker() {
  if (imageLandmarker) return imageLandmarker;
  imageLandmarker = await create("IMAGE");
  return imageLandmarker;
}

export async function detectOnImage(source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement) {
  const landmarker = await getImageLandmarker();
  return landmarker.detect(source) as FaceLandmarkerResult;
}

export async function detectOnVideo(video: HTMLVideoElement, timestamp: number) {
  const landmarker = await getVideoLandmarker();
  return landmarker.detectForVideo(video, timestamp) as FaceLandmarkerResult;
}
