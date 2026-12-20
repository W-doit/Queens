"use client";

import { type ReactNode } from "react";

export default function AsesoraBadge({ note, action }: { note: string; action?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#e6dccb] bg-[#fffaf3]/92 p-3 shadow-sm backdrop-blur">
      <div
        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#d8c4a0] bg-[radial-gradient(circle_at_30%_30%,#f3e6d4,#b89a6a_55%,#5c4630)]"
        aria-hidden
      >
        <div className="absolute inset-x-[28%] top-[28%] h-[34%] rounded-full bg-[#f0dcc4]/90" />
        <div className="absolute inset-x-[22%] top-[58%] h-[42%] rounded-t-full bg-[#2a2218]/85" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#8a7355]">Asesora Queens</p>
        <p className="mt-1 text-sm leading-relaxed text-[#3d3226]">{note}</p>
      </div>
      {action}
    </div>
  );
}
