import { type ColorimetryRecord, type SeasonId } from "./types";

export type DrapeFamily = "spring" | "summer" | "autumn" | "winter";
export type DepthChoice = "light" | "true" | "bright" | "soft" | "deep";

export type ColorAnswers = {
  veins: "warm" | "cool" | "neutral";
  sun: "golden" | "mixed" | "burn";
  hair: "golden-light" | "golden-medium" | "ash-light" | "ash-medium" | "dark-cool" | "dark-warm";
  eyes: "warm" | "cool" | "dark" | "soft";
  contrast: "high" | "medium" | "low";
  metal: "gold" | "silver" | "both";
  drape: DrapeFamily;
  depth: DepthChoice;
};

type Axes = { warm: number; deep: number; clear: number };

export function scoreAxes(answers: ColorAnswers): Axes {
  let warm = 0;
  let deep = 0;
  let clear = 0;

  if (answers.veins === "warm") warm += 2;
  if (answers.veins === "cool") warm -= 2;

  if (answers.sun === "golden") warm += 2;
  if (answers.sun === "burn") warm -= 2;

  switch (answers.hair) {
    case "golden-light":
      warm += 2;
      deep -= 2;
      clear += 1;
      break;
    case "golden-medium":
      warm += 2;
      deep += 1;
      break;
    case "ash-light":
      warm -= 2;
      deep -= 2;
      break;
    case "ash-medium":
      warm -= 1;
      clear -= 1;
      break;
    case "dark-cool":
      warm -= 2;
      deep += 2;
      clear += 1;
      break;
    case "dark-warm":
      warm += 2;
      deep += 2;
      break;
  }

  switch (answers.eyes) {
    case "warm":
      warm += 1;
      break;
    case "cool":
      warm -= 1;
      break;
    case "dark":
      deep += 1;
      clear += 1;
      break;
    case "soft":
      clear -= 2;
      break;
  }

  if (answers.contrast === "high") {
    clear += 2;
    deep += 1;
  }
  if (answers.contrast === "low") {
    clear -= 2;
    deep -= 1;
  }

  if (answers.metal === "gold") warm += 2;
  if (answers.metal === "silver") warm -= 2;

  if (answers.depth === "light") deep -= 4;
  if (answers.depth === "deep") deep += 4;
  if (answers.depth === "bright") clear += 4;
  if (answers.depth === "soft") clear -= 4;

  return { warm, deep, clear };
}

function tally(answers: ColorAnswers) {
  const axes = scoreAxes(answers);
  const scores: Record<DrapeFamily, number> = {
    spring: 0,
    summer: 0,
    autumn: 0,
    winter: 0,
  };

  if (axes.warm >= 0) {
    scores.spring += axes.warm;
    scores.autumn += axes.warm;
  } else {
    scores.summer += -axes.warm;
    scores.winter += -axes.warm;
  }

  if (axes.deep >= 0) {
    scores.autumn += axes.deep;
    scores.winter += axes.deep;
  } else {
    scores.spring += -axes.deep;
    scores.summer += -axes.deep;
  }

  if (axes.clear >= 0) {
    scores.spring += axes.clear * 0.5;
    scores.winter += axes.clear * 0.5;
  } else {
    scores.summer += -axes.clear * 0.5;
    scores.autumn += -axes.clear * 0.5;
  }

  scores[answers.drape] += 8;
  return { scores, axes };
}

function seasonFromDrape(family: DrapeFamily, depth: DepthChoice): SeasonId {
  const table: Record<DrapeFamily, Record<DepthChoice, SeasonId>> = {
    spring: {
      light: "light-spring",
      true: "warm-spring",
      bright: "bright-spring",
      soft: "warm-spring",
      deep: "warm-spring",
    },
    summer: {
      light: "light-summer",
      true: "cool-summer",
      bright: "cool-summer",
      soft: "soft-summer",
      deep: "cool-summer",
    },
    autumn: {
      light: "soft-autumn",
      true: "warm-autumn",
      bright: "warm-autumn",
      soft: "soft-autumn",
      deep: "deep-autumn",
    },
    winter: {
      light: "cool-winter",
      true: "cool-winter",
      bright: "bright-winter",
      soft: "deep-winter",
      deep: "deep-winter",
    },
  };
  return table[family][depth];
}

function seasonFromScores(family: DrapeFamily, axes: Axes): SeasonId {
  if (family === "spring") {
    if (axes.deep <= -1) return "light-spring";
    if (axes.clear >= 2) return "bright-spring";
    return "warm-spring";
  }
  if (family === "summer") {
    if (axes.deep <= -1) return "light-summer";
    if (axes.clear <= -2) return "soft-summer";
    return "cool-summer";
  }
  if (family === "autumn") {
    if (axes.clear <= -2) return "soft-autumn";
    if (axes.deep >= 3) return "deep-autumn";
    return "warm-autumn";
  }
  if (axes.clear >= 3 && axes.clear > axes.deep) return "bright-winter";
  if (axes.deep >= 3) return "deep-winter";
  return "cool-winter";
}

export type Choice3 = ColorimetryRecord["metal"];
export type ContrastChoice = ColorimetryRecord["contrast"];
export type UndertoneResult = ColorimetryRecord["undertone"];

export type { ColorimetryRecord };

export type SeasonReading = {
  id: SeasonId;
  family: DrapeFamily;
  skinAgrees: boolean;
  colorimetry?: ColorimetryRecord;
};

/** Fría o cálida solo si el metal y el color coinciden. Si no, queda neutra y decide el paño. */
export function resolveUndertone(metal: Choice3, confirm: Choice3): UndertoneResult {
  if (metal === "cold" && confirm === "cold") return "cold";
  if (metal === "warm" && confirm === "warm") return "warm";
  return "neutral";
}

export function familiesFor(undertone: UndertoneResult): DrapeFamily[] {
  if (undertone === "cold") return ["summer", "winter"];
  if (undertone === "warm") return ["spring", "autumn"];
  return ["spring", "summer", "autumn", "winter"];
}

export function seasonFromChoice(record: ColorimetryRecord): SeasonReading {
  const warmFamily = record.family === "spring" || record.family === "autumn";
  const skinAgrees =
    record.undertone === "neutral" ||
    (record.undertone === "warm" && warmFamily) ||
    (record.undertone === "cold" && !warmFamily);
  return {
    id: seasonFromDrape(record.family, record.depth),
    family: record.family,
    skinAgrees,
    colorimetry: record,
  };
}

/** Frase corta del dossier: temperatura, contraste, metal y color de confirmación. */
export function colorimetryChoices(record: ColorimetryRecord) {
  const temp = record.undertone === "cold" ? "Fría" : record.undertone === "warm" ? "Cálida" : "Neutra";
  const cloth = record.contrast === "white" ? "blanco" : record.contrast === "black" ? "negro" : "blanco y negro";
  const metal = record.metal === "cold" ? "plata" : record.metal === "warm" ? "dorado" : "plata y dorado";
  const confirm = record.confirm === "cold" ? "fucsia" : record.confirm === "warm" ? "naranja" : "fucsia y naranja";
  return `${temp} · ${cloth} · ${metal} y ${confirm}`;
}

export function levelLabel(family: DrapeFamily, depth: DepthChoice) {
  const labels: Record<DrapeFamily, Partial<Record<DepthChoice, string>>> = {
    spring: { light: "clara", true: "cálida", bright: "brillante" },
    summer: { light: "clara", true: "fría", soft: "suave" },
    autumn: { soft: "suave", true: "cálida", deep: "profunda" },
    winter: { deep: "profunda", true: "fría", bright: "brillante" },
  };
  return labels[family][depth] ?? depth;
}

export function resolveSeason(answers: ColorAnswers): SeasonReading {
  const { scores, axes } = tally(answers);
  const family = (Object.keys(scores) as DrapeFamily[]).reduce((best, key) =>
    scores[key] > scores[best] ? key : best
  );
  const drapeIsWarm = answers.drape === "spring" || answers.drape === "autumn";
  const skinWarm = axes.warm > 1;
  const skinCool = axes.warm < -1;
  const skinAgrees = !((skinWarm && !drapeIsWarm) || (skinCool && drapeIsWarm));
  const id =
    family === answers.drape
      ? seasonFromDrape(family, answers.depth)
      : seasonFromScores(family, axes);

  return { id, family, skinAgrees };
}
