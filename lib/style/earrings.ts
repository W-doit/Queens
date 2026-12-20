import { type FaceShapeId, type SeasonId } from "./types";
import { seasons } from "./seasons";

export const earringIds = ["boton", "aro-pequeno", "aro-medio", "aro-grande", "gota", "largo"] as const;
export type EarringId = (typeof earringIds)[number];

export type Earring = {
  id: EarringId;
  name: string;
  note: string;
};

export const earrings: Record<EarringId, Earring> = {
  boton: { id: "boton", name: "Botón", note: "Pequeño, junto al lóbulo, con un punto de luz." },
  "aro-pequeno": { id: "aro-pequeno", name: "Aro pequeño", note: "Un círculo corto que no baja de la mandíbula." },
  "aro-medio": { id: "aro-medio", name: "Aro medio", note: "El aro de diario, a media mejilla." },
  "aro-grande": { id: "aro-grande", name: "Aro grande", note: "Ancho y redondo, ocupa el lado de la cara." },
  gota: { id: "gota", name: "Gota", note: "Cae un poco y alarga la mirada hacia abajo." },
  largo: { id: "largo", name: "Largo", note: "Hilo o caída que pasa la mandíbula." },
};

/** Formas que suelen equilibrar cada cara. El resto se puede probar igual. */
export const earringsForFace: Record<FaceShapeId, EarringId[]> = {
  oval: ["aro-medio", "gota", "boton"],
  round: ["gota", "largo", "aro-pequeno"],
  square: ["aro-medio", "gota", "aro-pequeno"],
  rectangle: ["boton", "aro-medio", "aro-grande"],
  heart: ["gota", "largo", "aro-medio"],
  diamond: ["gota", "boton", "aro-pequeno"],
  triangle: ["boton", "aro-pequeno", "gota"],
};

export function earringSuits(face: FaceShapeId, id: EarringId) {
  return earringsForFace[face].includes(id);
}

export function isEarring(value: unknown): value is EarringId {
  return typeof value === "string" && (earringIds as readonly string[]).includes(value);
}

export type MetalId = "plata" | "dorado";

export const metals: Record<MetalId, { id: MetalId; name: string; color: string; light: string; dark: string }> = {
  plata: { id: "plata", name: "Plata", color: "#c5ced6", light: "#f4f7fa", dark: "#7d8791" },
  dorado: { id: "dorado", name: "Dorado", color: "#c9a227", light: "#f0d78c", dark: "#8a6a1f" },
};

export function metalForSeason(season: SeasonId): MetalId {
  return seasons[season].undertone === "Cálida" ? "dorado" : "plata";
}

export function isMetal(value: unknown): value is MetalId {
  return value === "plata" || value === "dorado";
}

/** Consejo de tamaño según el nivel de la estación. */
export function earringSeasonNote(season: SeasonId) {
  const data = seasons[season];
  const metal = metalForSeason(season) === "dorado" ? "oro" : "plata";
  if (season.startsWith("light") || season.startsWith("soft")) {
    return `En ${data.name.toLowerCase()} el metal va en ${metal}, en pieza fina. El brillo fuerte te pesa.`;
  }
  if (season.startsWith("deep") || season.startsWith("bright")) {
    return `En ${data.name.toLowerCase()} el ${metal} puede tener más presencia, siempre que no tape la mandíbula.`;
  }
  return `Tu estación pide ${metal}. ${data.metals}`;
}
