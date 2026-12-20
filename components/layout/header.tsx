"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type SessionUser = { name: string; email: string };

export default function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/yo")
      .then((response) => response.json())
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-20 border-b border-[#e4d8c4]/80 bg-[#f4eee4]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="font-serif text-2xl tracking-wide text-[#1a1510]">
          Queens
        </Link>
        <nav className="flex items-center gap-4 text-sm text-[#5c4c38] sm:gap-6">
          <Link href="/sesion" className="hover:text-[#1a1510]">
            Estudio
          </Link>
          <Link href="/ficha" className="hover:text-neutral-950">
            Diagnóstico
          </Link>
          <Link href="/contacto" className="hidden hover:text-neutral-950 sm:inline">
            Contacto
          </Link>
          {user ? (
            <Link href="/cuenta" className="font-medium text-neutral-950">
              {user.name.split(" ")[0]}
            </Link>
          ) : (
            <Link href="/login" className="font-medium text-neutral-950">
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
