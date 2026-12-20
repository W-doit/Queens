import { type SeasonId } from "./types";

export type HairColorAdvice = {
  suits: string[];
  avoid: string[];
  note: string;
};

export type HairSwatch = {
  name: string;
  hex: string;
  suits: boolean;
};

const hairHex: Record<string, string> = {
  "Rubio miel claro": "#d7b07a",
  "Rubio dorado suave": "#c9a15a",
  "Cobre muy claro": "#d08962",
  "Castaño claro con reflejo dorado": "#a97848",
  "Platino ceniza": "#d5d0c8",
  "Negro azulado": "#1b1c24",
  "Rubio frío": "#cfc6b4",
  Cobre: "#b85a32",
  "Rubio dorado": "#c4963e",
  "Castaño miel": "#8d5a32",
  "Caramelo cálido": "#b07a45",
  Ceniza: "#8d8680",
  Plata: "#b7b3ae",
  "Negro frío": "#1a1a1e",
  "Rubio dorado vivo": "#d4a43a",
  "Cobre brillante": "#c45a2c",
  "Castaño claro luminoso": "#a56a3c",
  "Beige apagado": "#b7a894",
  "Ceniza mate": "#8a847c",
  "Negro opaco": "#2a2724",
  "Rubio ceniza claro": "#cfc6b6",
  "Beige frío": "#c4b8a8",
  "Castaño claro con reflejo plata": "#8f8478",
  "Dorado fuerte": "#c4922a",
  Naranja: "#c4622d",
  "Castaño ceniza": "#6f675f",
  "Rubio platino suave": "#ddd6cc",
  "Chocolate frío": "#4a3c36",
  Miel: "#c4964a",
  "Dorado antiguo": "#a67c3a",
  "Castaño suave frío": "#7a6c62",
  "Beige taupe": "#a89888",
  "Rubio arena frío": "#cbbba6",
  "Negro intenso": "#141210",
  "Rubio limón": "#e0c56a",
  "Cobre vivo": "#c44e28",
  "Castaño avellana": "#7a5234",
  "Bronce suave": "#8d5e3a",
  "Rubio arena cálido": "#c4a06a",
  Platino: "#e4ddd4",
  "Fucsia en mechas": "#a33d6a",
  "Caoba cálido": "#6e3228",
  "Castaño dorado": "#8a5a30",
  Canela: "#a05a32",
  "Chocolate cálido": "#4a2e22",
  "Caoba profundo": "#4e2420",
  "Cobre oscuro": "#7a3420",
  "Negro con reflejo cálido": "#241814",
  "Rubio claro": "#d8c49a",
  "Ceniza pálido": "#c8c2ba",
  "Castaño muy oscuro frío": "#2c2422",
  "Castaño ceniza oscuro": "#3f3834",
  "Platino limpio": "#e8e2da",
  "Caoba frío profundo": "#3e2228",
  Dorado: "#c9a227",
  Caramelo: "#b8884a",
  "Negro brillante": "#121014",
  "Castaño frío intenso": "#3a2e2c",
  "Platino puro": "#ece6de",
  Beige: "#cbbba4",
  "Rubio miel": "#c9a05a",
  "Cobre apagado": "#8d4e34",
};

export function hairSwatches(season: SeasonId): HairSwatch[] {
  const advice = hairColorBySeason[season];
  return [
    ...advice.suits.map((name) => ({ name, hex: hairHex[name] ?? "#6b4a32", suits: true })),
    ...advice.avoid.map((name) => ({ name, hex: hairHex[name] ?? "#6b4a32", suits: false })),
  ];
}

export function hairSwatch(season: SeasonId, name: string | null) {
  if (!name) return null;
  return hairSwatches(season).find((swatch) => swatch.name === name) ?? null;
}

export const hairColorBySeason: Record<SeasonId, HairColorAdvice> = {
  "light-spring": {
    suits: ["Rubio miel claro", "Rubio dorado suave", "Cobre muy claro", "Castaño claro con reflejo dorado"],
    avoid: ["Platino ceniza", "Negro azulado", "Rubio frío"],
    note: "Los reflejos dorados y claros te dan luz. El ceniza te apaga.",
  },
  "warm-spring": {
    suits: ["Cobre", "Rubio dorado", "Castaño miel", "Caramelo cálido"],
    avoid: ["Ceniza", "Plata", "Negro frío"],
    note: "El dorado y el cobre potencian ojos y piel. El frío te deja gris.",
  },
  "bright-spring": {
    suits: ["Rubio dorado vivo", "Cobre brillante", "Castaño claro luminoso"],
    avoid: ["Beige apagado", "Ceniza mate", "Negro opaco"],
    note: "Necesitas brillo y claridad. Los tonos sucios te quitan relieve.",
  },
  "light-summer": {
    suits: ["Rubio ceniza claro", "Beige frío", "Castaño claro con reflejo plata"],
    avoid: ["Dorado fuerte", "Cobre", "Naranja"],
    note: "El frío claro te ilumina. El dorado te amarillea.",
  },
  "cool-summer": {
    suits: ["Castaño ceniza", "Rubio platino suave", "Chocolate frío"],
    avoid: ["Miel", "Cobre", "Dorado antiguo"],
    note: "Los reflejos fríos armonizan. El cálido pelea con tu subtono.",
  },
  "soft-summer": {
    suits: ["Castaño suave frío", "Beige taupe", "Rubio arena frío"],
    avoid: ["Negro intenso", "Rubio limón", "Cobre vivo"],
    note: "Los tonos matizados te sientan. El contraste duro te queda encima.",
  },
  "soft-autumn": {
    suits: ["Castaño avellana", "Bronce suave", "Rubio arena cálido"],
    avoid: ["Platino", "Negro azulado", "Fucsia en mechas"],
    note: "Los tierras suaves te integran. El frío brillante te endurece.",
  },
  "warm-autumn": {
    suits: ["Cobre", "Caoba cálido", "Castaño dorado", "Canela"],
    avoid: ["Ceniza", "Plata", "Rubio frío"],
    note: "El cobre y el dorado te potencian. El ceniza te apaga.",
  },
  "deep-autumn": {
    suits: ["Chocolate cálido", "Caoba profundo", "Cobre oscuro", "Negro con reflejo cálido"],
    avoid: ["Rubio claro", "Platino", "Ceniza pálido"],
    note: "La profundidad cálida te favorece. Lo claro te deja pequeña.",
  },
  "deep-winter": {
    suits: ["Negro azulado", "Castaño muy oscuro frío", "Caoba frío profundo"],
    avoid: ["Rubio dorado", "Cobre", "Miel"],
    note: "La profundidad fría te enciende. El dorado te calienta de más.",
  },
  "cool-winter": {
    suits: ["Negro frío", "Castaño ceniza oscuro", "Platino limpio"],
    avoid: ["Dorado", "Cobre", "Caramelo"],
    note: "El frío nítido potencia ojos y piel. El cálido te resta contraste.",
  },
  "bright-winter": {
    suits: ["Negro brillante", "Castaño frío intenso", "Platino puro"],
    avoid: ["Beige", "Rubio miel", "Cobre apagado"],
    note: "El color limpio y contrastado te favorece. Lo terroso te aplana.",
  },
};
