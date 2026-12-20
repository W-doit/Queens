"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { type FaceShapeId } from "@/lib/style/types";
import { type Landmark } from "@/lib/vision/landmarks";
import { cartulinaHolePath } from "@/lib/vision/shape-fit";
import { drapeShape, ovalFrame, studioPoints, visagismoGuides } from "@/lib/vision/studio-geometry";

export type StudioMode = "telas" | "cartulina" | "visagismo" | "clean";

/** Un color de tela. Con `light` y `dark` es un metalizado (lamé): brillo claro junto a sombra oscura. */
export type Fabric = { color: string; light?: string; dark?: string };

const METAL_STOPS = [
  [0, "dark"],
  [0.12, "color"],
  [0.28, "light"],
  [0.42, "color"],
  [0.58, "dark"],
  [0.74, "color"],
  [0.88, "light"],
  [1, "color"],
] as const;

/** El mismo color para un botón o una muestra en CSS. */
export function fabricCss(fabric: Fabric) {
  if (!fabric.light || !fabric.dark) return fabric.color;
  return `linear-gradient(135deg, ${METAL_STOPS.map(([at, tone]) => `${fabric[tone]} ${at * 100}%`).join(", ")})`;
}

export type StudioMirrorProps = {
  imageDataUrl: string;
  width: number;
  height: number;
  landmarks: Landmark[];
  mode?: StudioMode;
  /** Colores a probar: uno, dos (mitad y mitad) o un abanico entero. */
  fabrics?: Fabric[];
  /** Forma de rostro elegida al tomar la foto; la cartulina se recorta con ella. */
  faceShape?: FaceShapeId | null;
  /** Ocupa todo el alto disponible en vez de la proporción 3:4 con marco. */
  fill?: boolean;
  className?: string;
  /** Guía u otra capa encima de la foto, dentro del mismo recorte. */
  children?: ReactNode;
};

export default function StudioMirror({
  imageDataUrl,
  width,
  height,
  landmarks,
  mode = "clean",
  fabrics = [],
  faceShape = null,
  fill = false,
  className = "",
  children,
}: StudioMirrorProps) {
  const uid = useId().replace(/:/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 3, h: 4 });
  const geo = useMemo(() => studioPoints(landmarks, width, height), [landmarks, width, height]);
  const frame = useMemo(() => ovalFrame(geo), [geo]);
  const guides = useMemo(() => visagismoGuides(geo), [geo]);
  const drape = useMemo(() => drapeShape(geo), [geo]);

  // Hueco de la cartulina: la forma elegida al tomar la foto, ajustada a esta cara.
  const hole = useMemo(() => cartulinaHolePath(faceShape ?? "oval", geo.pixels), [geo, faceShape]);

  useEffect(() => {
    const element = boxRef.current;
    if (!element) return;
    const update = () => setBox({ w: element.clientWidth || 3, h: element.clientHeight || 4 });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // La foto se recorta para llenar el espejo; los colores se reparten solo por la parte visible.
  const scale = Math.max(box.w / width, box.h / height);
  const visibleWidth = box.w / scale;
  const visibleLeft = (width - visibleWidth) / 2;

  const telas = mode === "telas" && fabrics.length > 0;
  const cartulina = mode === "cartulina" && fabrics.length > 0;
  const card = cartulina && !fill;

  const areaLeft = card ? frame.card.x : visibleLeft;
  const areaWidth = card ? frame.card.w : visibleWidth;
  // Con dos colores, la mitad cae en el centro de la cara.
  const middle = Math.min(areaLeft + areaWidth * 0.7, Math.max(areaLeft + areaWidth * 0.3, geo.bounds.cx));
  const bands = fabrics.map((fabric, index) => {
    const x0 = fabrics.length === 2 ? (index === 0 ? areaLeft : middle) : areaLeft + (areaWidth / fabrics.length) * index;
    const x1 =
      fabrics.length === 2
        ? index === 0
          ? middle
          : areaLeft + areaWidth
        : areaLeft + (areaWidth / fabrics.length) * (index + 1);
    return { fabric, x0, x1 };
  });
  const colorTop = telas ? drape.top : 0;

  const id = (name: string) => `${name}-${uid}`;
  const colorRects = bands.map(({ fabric, x0, x1 }, index) => (
    <rect
      key={index}
      x={x0}
      y={0}
      width={x1 - x0 + 0.5}
      height={height}
      fill={fabric.light && fabric.dark ? `url(#${id(`metal${index}`)})` : fabric.color}
    />
  ));

  return (
    <div className={`relative ${fill ? "h-full" : ""} ${className}`}>
      {fill ? null : (
        <div className="absolute -inset-[10px] rounded-[2.4rem] bg-[linear-gradient(145deg,#f3e7d4,#c4a574_40%,#7a6244_78%,#3d3226)] opacity-95" />
      )}
      <div
        className={
          fill
            ? "relative h-full overflow-hidden rounded-[1.6rem] border border-[#c4a574]/70 shadow-[0_18px_50px_rgba(60,40,20,0.22)]"
            : "relative overflow-hidden rounded-[1.9rem] border border-[#efe3d0]/50 bg-[#f7f1e8] p-2 shadow-[0_28px_80px_rgba(60,40,20,0.28)]"
        }
      >
        <div
          ref={boxRef}
          className={`relative overflow-hidden bg-[#ebe4d8] ${fill ? "h-full" : "aspect-[3/4] rounded-[1.45rem]"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageDataUrl}
            alt="Tu espejo"
            className={`absolute inset-0 h-full w-full object-cover ${fill ? "object-top" : "object-[center_18%]"}`}
          />

          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio={fill ? "xMidYMin slice" : "xMidYMid slice"}
          >
            <defs>
              <clipPath id={id("drape")}>
                <path d={drape.path} />
              </clipPath>
              <clipPath id={id("card")}>
                <rect x={frame.card.x} y={frame.card.y} width={frame.card.w} height={frame.card.h} rx={10} />
              </clipPath>
              <mask id={id("hole")} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
                <rect width={width} height={height} fill="white" />
                <path d={hole} fill="black" />
              </mask>

              {bands.map(({ fabric, x0, x1 }, index) =>
                fabric.light && fabric.dark ? (
                  <linearGradient
                    key={index}
                    id={id(`metal${index}`)}
                    gradientUnits="userSpaceOnUse"
                    x1={x0}
                    y1={colorTop}
                    x2={x1}
                    y2={colorTop + (x1 - x0)}
                    spreadMethod="reflect"
                  >
                    {METAL_STOPS.map(([at, tone]) => (
                      <stop key={at} offset={at} stopColor={fabric[tone]} />
                    ))}
                  </linearGradient>
                ) : null
              )}

              {/* Junto a la cara el color va puro: los pliegues aparecen poco a poco hacia abajo. */}
              <linearGradient id={id("foldShade")} gradientUnits="userSpaceOnUse" x1={0} y1={drape.top} x2={0} y2={drape.top + geo.faceH * 0.55}>
                <stop offset="0" stopColor="#000000" stopOpacity="0" />
                <stop offset="1" stopColor="#000000" stopOpacity="0.32" />
              </linearGradient>
              <linearGradient id={id("foldLight")} gradientUnits="userSpaceOnUse" x1={0} y1={drape.top} x2={0} y2={drape.top + geo.faceH * 0.55}>
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0.28" />
              </linearGradient>
              {/* La tela se oscurece un poco al girar sobre los hombros. */}
              <linearGradient
                id={id("volume")}
                gradientUnits="userSpaceOnUse"
                x1={drape.cx - geo.faceW * 1.7}
                y1={0}
                x2={drape.cx + geo.faceW * 1.7}
                y2={0}
              >
                <stop offset="0" stopColor="#000000" stopOpacity="0.2" />
                <stop offset="0.3" stopColor="#000000" stopOpacity="0.04" />
                <stop offset="0.5" stopColor="#000000" stopOpacity="0" />
                <stop offset="0.7" stopColor="#000000" stopOpacity="0.04" />
                <stop offset="1" stopColor="#000000" stopOpacity="0.2" />
              </linearGradient>
              <filter id={id("soft")} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
                <feGaussianBlur stdDeviation={geo.faceW * 0.04} />
              </filter>
              {/* Grano suave de tela. */}
              <filter id={id("weave")} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
                <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" />
                <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 0.55 0" />
              </filter>
            </defs>

            {telas ? (
              <g>
                <g clipPath={`url(#${id("drape")})`}>
                  {colorRects}
                  {bands.slice(1).map(({ x0 }, index) => (
                    <line
                      key={index}
                      x1={x0}
                      y1={0}
                      x2={x0}
                      y2={height}
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth={Math.max(1, width * 0.002)}
                    />
                  ))}
                  <rect width={width} height={height} fill={`url(#${id("volume")})`} />
                  <g filter={`url(#${id("soft")})`} fill="none" strokeLinecap="round">
                    {drape.folds.map(({ d, weight }, index) => (
                      <path
                        key={`shade-${index}`}
                        d={d}
                        opacity={0.65 + weight * 0.35}
                        stroke={`url(#${id("foldShade")})`}
                        strokeWidth={geo.faceW * (0.06 + weight * 0.08)}
                      />
                    ))}
                    {drape.folds.map(({ d, weight }, index) => (
                      <path
                        key={`light-${index}`}
                        d={d}
                        opacity={0.6 + weight * 0.4}
                        transform={`translate(${geo.faceW * (0.05 + weight * 0.05)} 0)`}
                        stroke={`url(#${id("foldLight")})`}
                        strokeWidth={geo.faceW * (0.045 + weight * 0.045)}
                      />
                    ))}
                  </g>
                  <rect
                    width={width}
                    height={height}
                    filter={`url(#${id("weave")})`}
                    opacity="0.35"
                    style={{ mixBlendMode: "multiply" }}
                  />
                </g>
                <path d={drape.edge} fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth={Math.max(1, geo.faceW * 0.008)} />
              </g>
            ) : null}

            {cartulina ? (
              <g>
                <g clipPath={card ? `url(#${id("card")})` : undefined}>
                  <g mask={`url(#${id("hole")})`}>{colorRects}</g>
                </g>
                {card ? (
                  <rect
                    x={frame.card.x}
                    y={frame.card.y}
                    width={frame.card.w}
                    height={frame.card.h}
                    rx={10}
                    fill="none"
                    stroke="rgba(0,0,0,0.12)"
                    strokeWidth="2"
                  />
                ) : null}
              </g>
            ) : null}

            {mode === "visagismo" ? (
              <g fill="none" stroke="rgba(255,248,235,0.78)" strokeWidth="1.4">
                <line
                  x1={guides.symmetry.x1}
                  y1={guides.symmetry.y1}
                  x2={guides.symmetry.x2}
                  y2={guides.symmetry.y2}
                  strokeDasharray="4 5"
                />
                {guides.thirds.map((y, i) => (
                  <line
                    key={i}
                    x1={geo.bounds.minX - geo.faceW * 0.08}
                    y1={y}
                    x2={geo.bounds.maxX + geo.faceW * 0.08}
                    y2={y}
                    strokeOpacity="0.7"
                  />
                ))}
                <line
                  x1={guides.widest.x1}
                  y1={guides.widest.y1}
                  x2={guides.widest.x2}
                  y2={guides.widest.y2}
                  stroke="#f0d7a4"
                  strokeWidth="1.6"
                />
                <path
                  d={`M${guides.jaw.x1} ${guides.jaw.y1} Q${guides.jaw.x2} ${guides.jaw.y2 + geo.faceH * 0.05} ${guides.jaw.x3} ${guides.jaw.y3}`}
                  stroke="#f0d7a4"
                />
                <line
                  x1={geo.bounds.minX}
                  y1={guides.hairLength}
                  x2={geo.bounds.maxX}
                  y2={guides.hairLength}
                  strokeDasharray="3 4"
                  strokeOpacity="0.85"
                />
                <circle cx={geo.bounds.cx} cy={guides.hairLength} r="3.5" fill="rgba(240,215,164,0.9)" stroke="none" />
              </g>
            ) : null}
          </svg>

          {fill ? null : (
            <p className="absolute inset-x-0 bottom-3 text-center text-[10px] uppercase tracking-[0.28em] text-[#5c4c38]/80">
              Espejo Queens
            </p>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
