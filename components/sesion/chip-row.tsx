"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Carril de pastillas: se desliza a izquierda y derecha, también con la rueda. */
export default function ChipRow({ activeKey, children }: { activeKey: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const active = row.querySelector<HTMLElement>("[aria-pressed='true']");
    if (!active) return;
    const left = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [activeKey]);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const onWheel = (event: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth + 2) return;
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => row.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={ref}
      className="flex cursor-grab gap-1.5 overflow-x-auto overscroll-x-contain px-0.5 pb-1 touch-pan-x active:cursor-grabbing [-webkit-overflow-scrolling:touch]"
      onPointerDown={(event) => {
        if (event.pointerType === "touch") return;
        const row = ref.current;
        if (!row) return;
        drag.current = { active: true, startX: event.clientX, startLeft: row.scrollLeft, moved: false };
      }}
      onPointerMove={(event) => {
        const row = ref.current;
        if (!row || !drag.current.active) return;
        const delta = event.clientX - drag.current.startX;
        if (Math.abs(delta) > 4) drag.current.moved = true;
        row.scrollLeft = drag.current.startLeft - delta;
      }}
      onPointerUp={() => {
        drag.current.active = false;
      }}
      onPointerLeave={() => {
        drag.current.active = false;
      }}
      onClickCapture={(event) => {
        if (!drag.current.moved) return;
        event.preventDefault();
        event.stopPropagation();
        drag.current.moved = false;
      }}
    >
      {children}
    </div>
  );
}
