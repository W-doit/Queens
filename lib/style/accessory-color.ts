export const accessoryColorIds = ["negro", "plata", "dorado", "carey"] as const;
export type AccessoryColorId = (typeof accessoryColorIds)[number];

export type AccessoryColor = {
  id: AccessoryColorId;
  name: string;
  color: string;
  light: string;
  dark: string;
  metal: boolean;
};

export const accessoryColors: Record<AccessoryColorId, AccessoryColor> = {
  negro: { id: "negro", name: "Negro", color: "#1a1510", light: "#3d3832", dark: "#0b0908", metal: false },
  plata: { id: "plata", name: "Plata", color: "#c5ced6", light: "#f4f7fa", dark: "#7d8791", metal: true },
  dorado: { id: "dorado", name: "Dorado", color: "#c9a227", light: "#f0d78c", dark: "#8a6a1f", metal: true },
  carey: { id: "carey", name: "Carey", color: "#8a4b24", light: "#c4844a", dark: "#4a2812", metal: false },
};

export const defaultAccessoryColor: AccessoryColorId = "negro";

export function isAccessoryColor(value: unknown): value is AccessoryColorId {
  return typeof value === "string" && (accessoryColorIds as readonly string[]).includes(value);
}

export type AccessoryPose = { x: number; y: number };

export const defaultAccessoryPose: AccessoryPose = { x: 0, y: 0 };

export function isAccessoryPose(value: unknown): value is AccessoryPose {
  if (!value || typeof value !== "object") return false;
  const pose = value as AccessoryPose;
  return typeof pose.x === "number" && typeof pose.y === "number";
}

export function clampAccessoryPose(pose: AccessoryPose): AccessoryPose {
  return {
    x: Math.min(0.28, Math.max(-0.28, pose.x)),
    y: Math.min(0.28, Math.max(-0.28, pose.y)),
  };
}
