"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PasswordForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "No se pudo cambiar la contraseña.");
        return;
      }
      setCurrent("");
      setNext("");
      setSaved(true);
    } catch {
      setError("No hay conexión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-neutral-500">{email}</p>
        <h1 className="mt-2 font-serif text-4xl text-neutral-950">{name}</h1>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <h2 className="font-serif text-2xl">Cambiar contraseña</h2>
        <div className="space-y-2">
          <Label htmlFor="current">Contraseña actual</Label>
          <Input
            id="current"
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="next">Contraseña nueva</Label>
          <Input
            id="next"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={next}
            onChange={(event) => setNext(event.target.value)}
          />
        </div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {saved ? <p className="text-sm text-neutral-700">Contraseña actualizada.</p> : null}
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando…" : "Guardar contraseña"}
        </Button>
      </form>
      <Button type="button" variant="outline" onClick={logout}>
        Cerrar sesión
      </Button>
    </div>
  );
}
