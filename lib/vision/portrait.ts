import { type Landmark } from "./landmarks";

const DB = "queens-portrait";
const STORE = "portrait";
const KEY = "current";

export type PortraitRecord = {
  imageDataUrl: string;
  width: number;
  height: number;
  landmarks: Landmark[];
  mirrored: boolean;
  createdAt: string;
};

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePortrait(record: PortraitRecord) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(record, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function loadPortrait() {
  const db = await openDb();
  const record = await new Promise<PortraitRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(KEY);
    request.onsuccess = () => resolve((request.result as PortraitRecord) || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return record;
}

export async function clearPortrait() {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export function canvasFromVideo(video: HTMLVideoElement, mirror = true) {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo capturar la foto.");
  if (mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0);
  return canvas;
}

export function mirrorLandmarks(landmarks: Landmark[]): Landmark[] {
  return landmarks.map((point) => ({ ...point, x: 1 - point.x }));
}
