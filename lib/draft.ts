import { type AccessoryColorId, type AccessoryPose } from "./style/accessory-color";
import { type EarringId, type MetalId } from "./style/earrings";
import { type HaircutId } from "./style/haircuts";
import { type StyleProfile } from "./style/types";
import { type GlassesStyleId } from "./vision/glasses";
import { clearPortrait } from "./vision/portrait";

export type StyleDraft = StyleProfile & {
  glassesStyle: GlassesStyleId | null;
  glassesColor: AccessoryColorId | null;
  glassesPose: AccessoryPose | null;
  /** Eje de asimetría colocado a mano. null = centro detectado. */
  asymmetry: { x: number; y: number } | null;
  haircut: HaircutId | null;
  /** Sitio del pelo sobre la foto. null = encaje automático. */
  hairPose: { x: number; y: number } | null;
  hairColor: string | null;
  earring: EarringId | null;
  earringColor: AccessoryColorId | null;
  earringPose: AccessoryPose | null;
  metal: MetalId | null;
  updatedAt: string | null;
};

export const emptyDraft: StyleDraft = {
  faceShape: null,
  season: null,
  bodyShape: null,
  skinAgrees: null,
  colorimetry: null,
  glassesStyle: null,
  glassesColor: null,
  glassesPose: null,
  asymmetry: null,
  haircut: null,
  hairPose: null,
  hairColor: null,
  earring: null,
  earringColor: null,
  earringPose: null,
  metal: null,
  updatedAt: null,
};

const KEY = "queens.draft";

export function loadDraft(): StyleDraft {
  if (typeof window === "undefined") return emptyDraft;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyDraft;
    return { ...emptyDraft, ...(JSON.parse(raw) as Partial<StyleDraft>) };
  } catch {
    return emptyDraft;
  }
}

export function saveDraft(draft: StyleDraft) {
  const next = { ...draft, updatedAt: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export async function clearDraft() {
  localStorage.removeItem(KEY);
  await clearPortrait().catch(() => undefined);
}
