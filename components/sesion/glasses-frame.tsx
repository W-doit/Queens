"use client";

import { useId } from "react";
import { GlassesDrawing, toneFromHex } from "@/components/sesion/glasses-drawing";
import { accessoryColors, isAccessoryColor, type AccessoryColorId } from "@/lib/style/accessory-color";
import { type GlassesStyleId } from "@/lib/vision/glasses";

export default function GlassesFrame({
  style,
  color = "negro",
  className = "",
}: {
  style: GlassesStyleId;
  color?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const tone = isAccessoryColor(color) ? accessoryColors[color as AccessoryColorId] : toneFromHex(color);
  return (
    <svg viewBox="0 0 200 84" className={`h-full w-full overflow-visible ${className}`} aria-hidden>
      <GlassesDrawing style={style} tone={tone} uid={uid} />
    </svg>
  );
}
