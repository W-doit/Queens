import { type FaceShapeId } from "./types";

export const haircutIds = ["pixie", "bob", "chin", "lob", "long", "layers", "curtain", "waves"] as const;
export type HaircutId = (typeof haircutIds)[number];

export type Haircut = {
  id: HaircutId;
  name: string;
  note: string;
};

export const haircuts: Record<HaircutId, Haircut> = {
  pixie: { id: "pixie", name: "Pixie", note: "Muy corto, deja la frente y la mandíbula a la vista." },
  bob: { id: "bob", name: "Bob mandíbula", note: "Termina a la altura de la mandíbula, con la línea recta." },
  chin: { id: "chin", name: "Bob mentón", note: "Pasa justo el mentón y suaviza la parte baja." },
  lob: { id: "lob", name: "Hombros", note: "Melena a los hombros, el largo más fácil de llevar." },
  long: { id: "long", name: "Largo", note: "Pasa el pecho y alarga la silueta." },
  layers: { id: "layers", name: "Capas", note: "Capas desde el pómulo, con movimiento en las puntas." },
  curtain: { id: "curtain", name: "Cortina", note: "Flequillo abierto que enmarca la frente y los pómulos." },
  waves: { id: "waves", name: "Ondas", note: "Ondas sueltas desde la mandíbula hacia abajo." },
};

/** Cortes que suelen equilibrar cada forma. El resto se puede probar igual. */
export const cutsForFace: Record<FaceShapeId, HaircutId[]> = {
  oval: ["lob", "chin", "layers", "waves"],
  round: ["layers", "long", "waves", "curtain"],
  square: ["waves", "curtain", "layers", "long"],
  rectangle: ["curtain", "lob", "waves", "layers"],
  heart: ["chin", "layers", "waves", "lob"],
  diamond: ["curtain", "chin", "waves", "layers"],
  triangle: ["curtain", "long", "layers", "lob"],
};

export function haircutSuits(face: FaceShapeId, cut: HaircutId) {
  return cutsForFace[face].includes(cut);
}

export function isHaircut(value: unknown): value is HaircutId {
  return typeof value === "string" && (haircutIds as readonly string[]).includes(value);
}
