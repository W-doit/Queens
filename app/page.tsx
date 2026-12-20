import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.65),_transparent_55%),linear-gradient(180deg,#f7f1e8_0%,#ebe3d6_42%,#f4eee4_100%)]" />
      <div className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full bg-[#d8c4a0]/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 bottom-8 h-72 w-72 rounded-full bg-[#c4a574]/18 blur-3xl" />

      <section className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-12 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div className="max-w-xl">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#8a7355]">Estudio boutique</p>
          <h1 className="mt-5 font-serif text-5xl leading-[0.95] text-[#1a1510] sm:text-7xl">Queens</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-[#5c4c38]">
            Una cita íntima de colorimetría y visagismo. Te sientas frente al espejo, con tu asesora, y vemos juntos qué colores te iluminan.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-[#1a1510] text-[#f7f0e4] hover:bg-[#2a2218]">
              <Link href="/sesion">Entrar al estudio</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-[#b59a6a] bg-transparent text-[#1a1510]">
              <Link href="/ficha">Mi diagnóstico</Link>
            </Button>
          </div>
          <p className="mt-8 max-w-sm text-sm text-[#8a7355]">
            Telas bajo el cuello, cartulinas ovaladas y un resumen que puedes guardar.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-4 rounded-[2.6rem] bg-[linear-gradient(145deg,#f3e7d4,#c4a574_42%,#7a6244_78%,#3d3226)] opacity-95" />
          <div className="relative overflow-hidden rounded-[2rem] border border-[#efe3d0]/50 bg-[#f7f1e8] p-3 shadow-[0_40px_100px_rgba(40,25,10,0.28)]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-[radial-gradient(ellipse_at_50%_18%,#ffffff_0%,#ebe4d8_45%,#d9cec0_100%)]">
              <div className="absolute inset-x-10 top-8 h-10 rounded-full bg-white/50 blur-md" />
              <div className="absolute inset-x-[18%] top-[12%] bottom-[10%] rounded-[45%] border border-[#c4a574]/45 shadow-[inset_0_0_60px_rgba(255,255,255,0.35)]" />
              <div className="absolute inset-x-[24%] top-[16%] h-[34%] rounded-[50%] border border-dashed border-[#a8906c]/50" />
              <div className="absolute inset-x-[14%] top-[52%] h-[34%] rounded-[38%] bg-[#f8f6f2]/85" />
              <div className="absolute left-[10%] top-[54%] h-28 w-[38%] rounded-tl-[40%] rounded-bl-[20%] bg-[#C0C6CE]/75" />
              <div className="absolute right-[10%] top-[54%] h-28 w-[38%] rounded-tr-[40%] rounded-br-[20%] bg-[#C9A227]/75" />
              <div className="absolute bottom-5 left-1/2 h-12 w-12 -translate-x-1/2 overflow-hidden rounded-full border border-[#d8c4a0] bg-[radial-gradient(circle_at_30%_30%,#f3e6d4,#b89a6a_55%,#5c4630)]" />
              <p className="absolute inset-x-0 bottom-20 text-center text-[10px] uppercase tracking-[0.28em] text-[#5c4c38]/80">
                Espejo · telas · cartulina
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
