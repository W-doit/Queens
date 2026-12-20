import { accessoryColors, type AccessoryColor } from "@/lib/style/accessory-color";
import { glassesDesign, type GlassesStyleId } from "@/lib/vision/glasses";

export function toneFromHex(color: string): AccessoryColor {
  const value = color.toLowerCase();
  if (value.includes("c5ced6") || value.includes("c0c6ce") || value.includes("c5cdd4")) return accessoryColors.plata;
  if (value.includes("c9a227") || value.includes("b08d57") || value.includes("c9a24b")) return accessoryColors.dorado;
  if (value.includes("8a4b24") || value.includes("carey")) return accessoryColors.carey;
  return { ...accessoryColors.negro, color };
}

export function GlassesDrawing({
  style,
  tone,
  uid,
}: {
  style: GlassesStyleId;
  tone: AccessoryColor;
  uid: string;
}) {
  const design = glassesDesign(style);
  const acetate = !tone.metal;
  const frameFill = tone.id === "carey" ? `url(#carey-${uid})` : tone.metal ? `url(#metal-${uid})` : `url(#acetate-${uid})`;
  const rimStroke = tone.metal ? `url(#metal-${uid})` : tone.color;
  const lensFill = "rgba(214, 226, 232, 0.16)";
  const metalRim = tone.metal || Boolean(design.thinRim);

  return (
    <g>
      <defs>
        <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={tone.dark} />
          <stop offset="22%" stopColor={tone.light} />
          <stop offset="48%" stopColor={tone.color} />
          <stop offset="72%" stopColor={tone.light} />
          <stop offset="100%" stopColor={tone.dark} />
        </linearGradient>
        <linearGradient id={`acetate-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone.light} />
          <stop offset="38%" stopColor={tone.color} />
          <stop offset="100%" stopColor={tone.dark} />
        </linearGradient>
        <linearGradient id={`lens-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
          <stop offset="42%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="100%" stopColor="rgba(180,198,210,0.12)" />
        </linearGradient>
        <pattern id={`carey-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#7a431f" />
          <ellipse cx="4.2" cy="4.5" rx="4.4" ry="2.8" fill="#c4844a" opacity="0.9" />
          <ellipse cx="12.5" cy="11.2" rx="4.2" ry="3.4" fill="#3d210f" />
          <ellipse cx="9.4" cy="2.4" rx="3.1" ry="1.8" fill="#e0b06a" opacity="0.55" />
          <circle cx="14.6" cy="5.2" r="1.7" fill="#2a160c" opacity="0.8" />
          <ellipse cx="2.2" cy="12.8" rx="2.6" ry="2.1" fill="#a35a2c" />
        </pattern>
        <filter id={`shadow-${uid}`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0.4" dy="1.1" stdDeviation="0.7" floodColor="#1a1510" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={`url(#shadow-${uid})`}>
        {tone.metal ? (
          <>
            <path d="M22 40.6C8 38.2-8 41.4-32 50.2" fill="none" stroke={rimStroke} strokeWidth="2.1" strokeLinecap="round" />
            <path d="M178 40.6C192 38.2 208 41.4 232 50.2" fill="none" stroke={rimStroke} strokeWidth="2.1" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d={design.leftTemple} fill={frameFill} />
            <path d={design.rightTemple} fill={frameFill} />
          </>
        )}
      </g>

      <path d={design.leftOuter} fill={lensFill} />
      <path d={design.rightOuter} fill={lensFill} />
      <path d={design.leftOuter} fill={`url(#lens-${uid})`} />
      <path d={design.rightOuter} fill={`url(#lens-${uid})`} />

      {acetate && !design.browLeft && !design.thinRim ? (
        <>
          <path d={`${design.leftOuter} ${design.leftInner}`} fill={frameFill} fillRule="evenodd" />
          <path d={`${design.rightOuter} ${design.rightInner}`} fill={frameFill} fillRule="evenodd" />
          <path d={design.leftOuter} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
          <path d={design.rightOuter} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
          <path d={design.leftInner} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="0.6" />
          <path d={design.rightInner} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="0.6" />
        </>
      ) : null}

      {metalRim && !design.browLeft ? (
        <>
          <path d={design.leftOuter} fill="none" stroke={acetate ? frameFill : rimStroke} strokeWidth={tone.metal ? 2.2 : 3.1} strokeLinejoin="round" />
          <path d={design.rightOuter} fill="none" stroke={acetate ? frameFill : rimStroke} strokeWidth={tone.metal ? 2.2 : 3.1} strokeLinejoin="round" />
        </>
      ) : null}

      {design.browLeft && design.browRight ? (
        <>
          <path d={design.browLeft} fill={frameFill} />
          <path d={design.browRight} fill={frameFill} />
          <path d={design.leftOuter} fill="none" stroke={rimStroke} strokeWidth={tone.metal ? 1.8 : 1.5} />
          <path d={design.rightOuter} fill="none" stroke={rimStroke} strokeWidth={tone.metal ? 1.8 : 1.5} />
        </>
      ) : null}

      <path d={design.bridge} fill="none" stroke={rimStroke} strokeWidth={tone.metal ? 2.1 : 3.4} strokeLinecap="round" />
      {design.extraBridge ? (
        <path d={design.extraBridge} fill="none" stroke={rimStroke} strokeWidth={tone.metal ? 1.8 : 2.6} strokeLinecap="round" />
      ) : null}

      {tone.metal ? (
        <>
          <path d="M86 46.5C84 50 83 53.5 84.5 56.5" fill="none" stroke={rimStroke} strokeWidth="1.1" />
          <path d="M114 46.5C116 50 117 53.5 115.5 56.5" fill="none" stroke={rimStroke} strokeWidth="1.1" />
          <ellipse cx="84.2" cy="57.4" rx="2.3" ry="3.1" fill={tone.light} stroke={tone.dark} strokeWidth="0.5" opacity="0.92" />
          <ellipse cx="115.8" cy="57.4" rx="2.3" ry="3.1" fill={tone.light} stroke={tone.dark} strokeWidth="0.5" opacity="0.92" />
        </>
      ) : null}

      <rect x={design.leftHinge.x - 1.6} y={design.leftHinge.y - 2.1} width="3.4" height="4.4" rx="0.7" fill={tone.dark} />
      <rect x={design.rightHinge.x - 1.8} y={design.rightHinge.y - 2.1} width="3.4" height="4.4" rx="0.7" fill={tone.dark} />

      <path d="M34 32C40 28.5 48 28 54 31" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M134 32C140 28.5 148 28 154 31" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}
