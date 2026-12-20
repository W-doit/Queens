export type OverlayPose = {
  offsetX: number;
  offsetY: number;
  scale: number;
  rotate: number;
};

export const defaultOverlayPose: OverlayPose = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  rotate: 0,
};

export function clampPose(pose: OverlayPose): OverlayPose {
  return {
    offsetX: Math.max(-55, Math.min(55, pose.offsetX)),
    offsetY: Math.max(-55, Math.min(55, pose.offsetY)),
    scale: Math.max(0.45, Math.min(2.2, pose.scale)),
    rotate: pose.rotate,
  };
}
