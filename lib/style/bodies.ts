import { type BodyShape, type BodyShapeId } from "./types";

export const bodyShapes: Record<BodyShapeId, BodyShape> = {
  hourglass: {
    id: "hourglass",
    name: "Reloj de arena",
    summary:
      "Busto y cadera se equilibran y la cintura se marca con claridad. El corte que sigue esa línea es el que mejor te sienta.",
    necklines:
      "Escotes en pico suave, barco, corazón y cuadrado. Dejan ver la clavícula sin tapar la cintura.",
    waist:
      "Cinturones, vestidos entallados, blazers con pinza y punto que ciñe bajo el pecho. La cintura es tu eje.",
    pants:
      "Rectos de talle alto, pitillo y palazzo con pinza. El talle alto sostiene la proporción.",
    skirts:
      "Lápiz a la rodilla, evase y midi con vuelo contenido. El volumen bajo la cintura acompaña la cadera.",
    avoid: [
      "Sacos rectos y sin pinza que borren la cintura",
      "Vestidos globo que sumen tela en el torso y en la cadera a la vez",
      "Cintura baja que corte la silueta por la parte más ancha",
    ],
  },
  pear: {
    id: "pear",
    name: "Pera",
    summary:
      "La cadera es más ancha que el busto. Conviene iluminar el torso y dejar la parte de abajo en línea limpia.",
    necklines:
      "Barco, palabra de honor, pico y cuellos abiertos. Un detalle en el hombro o un color claro arriba equilibra.",
    waist:
      "Marca la cintura, que suele ser tu zona más estrecha, y deja que la falda o el pantalón caigan rectos desde ahí.",
    pants:
      "Rectos, palazzo oscuros y bootcut suave. Evita el pitillo muy claro si quieres una línea continua.",
    skirts:
      "Evase desde la cintura y midi en tejido con caída. El vuelo empieza en la cintura, no en la cadera.",
    avoid: [
      "Bolsillos grandes y bordados a la altura de la cadera",
      "Pantalones skinny muy claros con un top ancho y oscuro",
      "Volantes colocados en la parte más ancha de la cadera",
    ],
  },
  inverted: {
    id: "inverted",
    name: "Triángulo invertido",
    summary:
      "El busto o los hombros mandan sobre la cadera. El equilibrio llega dando peso visual de la cintura hacia abajo.",
    necklines:
      "Pico profundo, en V y halter suave. Restan anchura al hombro. Un escote barco muy amplio la suma.",
    waist:
      "Una cintura definida y un bajo con algo de vuelo compensan el torso.",
    pants:
      "Rectos anchos, palazzo y pinzas. Un pantalón con presencia equilibra el hombro.",
    skirts:
      "Evase, plato suave y midi con movimiento. El volumen vive debajo de la cintura.",
    avoid: [
      "Hombreras marcadas y mangas farol",
      "Escotes barco muy anchos con un pantalón estrecho",
      "Estampados grandes solo en el torso",
    ],
  },
  rectangle: {
    id: "rectangle",
    name: "Rectángulo",
    summary:
      "Hombros, cintura y cadera van en una línea parecida. El juego está en crear curva: cintura, escote o vuelo.",
    necklines:
      "Pico, corazón, drapeado y cuellos con lazo. Rompen la línea recta del torso.",
    waist:
      "Cinturón, fajín o un corte imperio bajo el pecho. Aunque la cintura sea suave, marcarla cambia el conjunto.",
    pants:
      "Talle alto, rectos con pinza y cropped que enseñen el tobillo. Una bota o un zapato con forma alarga.",
    skirts:
      "Evase, tulipa y lápiz con una abertura. El vuelo o la abertura inventan la cadera.",
    avoid: [
      "Conjuntos de una sola pieza sin ningún quiebro",
      "Vestidos columna si no llevan cinturón ni escote",
      "Capas anchas de arriba abajo en el mismo tono apagado",
    ],
  },
  apple: {
    id: "apple",
    name: "Manzana",
    summary:
      "El volumen se concentra en el abdomen y el busto, con unas piernas a menudo más estrechas. Se viste la vertical y se aligera el centro.",
    necklines:
      "Pico, V y camisero abierto. Alargan el cuello y despejan el centro del torso.",
    waist:
      "Mejor una cintura sugerida bajo el pecho, o un corte que pase de largo por el abdomen, que un cinturón apretado en la parte más ancha.",
    pants:
      "Rectos de tiro medio-alto, pitillo oscuro y palazzo fluidos. La pierna en línea continua alarga.",
    skirts:
      "Evase desde debajo del busto o lápiz por la rodilla si el tejido no marca el abdomen.",
    avoid: [
      "Cinturones anchos justo sobre el abdomen",
      "Cuellos altos y cerrados que acorten el cuello",
      "Tejidos rígidos que hagan caja en el torso",
    ],
  },
};

export function classifyBody(bust: number, waist: number, hips: number): BodyShapeId | null {
  if (![bust, waist, hips].every((value) => value >= 50 && value <= 200)) return null;

  const bustHipsGap = Math.abs(bust - hips) / Math.max(bust, hips);
  const waistRatio = waist / ((bust + hips) / 2);
  const hipsOverBust = (hips - bust) / bust;
  const bustOverHips = (bust - hips) / hips;

  if (waist / bust >= 0.9 && waist / hips >= 0.9 && bust >= hips * 0.98) return "apple";
  if (bustHipsGap <= 0.08 && waistRatio <= 0.8) return "hourglass";
  if (hipsOverBust >= 0.08) return "pear";
  if (bustOverHips >= 0.08) return "inverted";
  return "rectangle";
}
