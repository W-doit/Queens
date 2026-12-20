"use client";

import { useEffect, useState } from "react";

/** Hint discreto solo en desarrollo; se puede cerrar. */
export default function MobileAccessHint() {
  const [url, setUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") return;
    const dismissed = sessionStorage.getItem("queens.lanHint") === "1";
    if (dismissed) return;
    fetch("/api/dev/lan")
      .then((response) => response.json())
      .then((data) => {
        if (data.url) {
          setUrl(data.url);
          setOpen(true);
        }
      })
      .catch(() => undefined);
  }, []);

  if (!open || !url) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md rounded-2xl border border-[#e6dccb] bg-[#fffaf3]/95 px-4 py-3 text-xs text-[#5c4c38] shadow-lg backdrop-blur sm:left-auto">
      <div className="flex items-start justify-between gap-3">
        <p>
          iPhone (misma Wi‑Fi):{" "}
          <span className="break-all font-medium text-[#1a1510]">{url}</span>
        </p>
        <button
          type="button"
          className="shrink-0 text-[#8a7355] underline"
          onClick={() => {
            sessionStorage.setItem("queens.lanHint", "1");
            setOpen(false);
          }}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
