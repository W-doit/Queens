"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bodyShapes, classifyBody, type BodyShapeId } from "@/lib/style";

export default function BodyStep({
  value,
  onChange,
}: {
  value: BodyShapeId | null;
  onChange: (id: BodyShapeId) => void;
}) {
  const [mode, setMode] = useState<"measures" | "pick">("measures");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [error, setError] = useState("");

  function calculate() {
    const result = classifyBody(Number(bust), Number(waist), Number(hips));
    if (!result) {
      setError("Usa centímetros reales, entre 50 y 200.");
      return;
    }
    setError("");
    onChange(result);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl text-neutral-950">Tu cuerpo</h1>
        <p className="mt-3 text-neutral-600">
          Sin foto. Con busto, cintura y cadera, o eligiendo la silueta si hoy no quieres medir.
        </p>
      </div>

      <div className="grid grid-cols-2 rounded-full bg-neutral-200/70 p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode("measures")}
          className={`rounded-full px-3 py-2 ${mode === "measures" ? "bg-white text-neutral-950" : "text-neutral-600"}`}
        >
          Con medidas
        </button>
        <button
          type="button"
          onClick={() => setMode("pick")}
          className={`rounded-full px-3 py-2 ${mode === "pick" ? "bg-white text-neutral-950" : "text-neutral-600"}`}
        >
          Elijo la silueta
        </button>
      </div>

      {mode === "measures" ? (
        <div className="space-y-4">
          <Measure id="bust" label="Busto" value={bust} onChange={setBust} />
          <Measure id="waist" label="Cintura" value={waist} onChange={setWaist} />
          <Measure id="hips" label="Cadera" value={hips} onChange={setHips} />
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <Button type="button" onClick={calculate}>
            Ver mi silueta
          </Button>
          {value ? (
            <p className="text-sm text-neutral-700">
              Lectura: <span className="font-medium">{bodyShapes[value].name}</span>. Si no te reconoces, elige la silueta a mano.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          {(Object.keys(bodyShapes) as BodyShapeId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`w-full rounded-2xl border px-4 py-4 text-left ${
                value === id ? "border-neutral-950 bg-white" : "border-neutral-200 bg-white/60 hover:border-neutral-400"
              }`}
            >
              <span className="font-serif text-xl">{bodyShapes[id].name}</span>
              <span className="mt-1 block text-sm text-neutral-600">{bodyShapes[id].summary}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Measure({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label} (cm)</Label>
      <Input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
