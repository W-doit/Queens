import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#e6dccb]/80 bg-[#f4eee4]/40">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 text-sm text-[#8a7355] sm:flex-row sm:items-center sm:justify-between">
        <p>Queens, estudio de colorimetría y visagismo. Una lectura de armonía, no un diagnóstico médico.</p>
        <div className="flex gap-4">
          <Link href="/contacto" className="hover:text-neutral-800">
            Contacto
          </Link>
          <Link href="/privacidad" className="hover:text-neutral-800">
            Privacidad
          </Link>
        </div>
      </div>
    </footer>
  );
}
