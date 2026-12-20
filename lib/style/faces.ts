import { type FaceShape, type FaceShapeId } from "./types";

export const faceShapes: Record<FaceShapeId, FaceShape> = {
  oval: {
    id: "oval",
    name: "Ovalado",
    summary:
      "El largo es un poco mayor que el ancho, la frente y la mandíbula se equilibran y los pómulos son el punto más amplio. Casi todo te sienta; el exceso es lo único que descompone la proporción.",
    signs: [
      "La cara cabe en un óvalo, sin ángulos duros",
      "La frente es un poco más ancha que la mandíbula",
      "El mentón no es ni cuadrado ni muy picudo",
    ],
    hair: {
      intro: "Puedes llevar casi cualquier largo. Elige el que te guste y evita solo lo que ensanche de más los lados.",
      suits: [
        "Melena a los hombros con capas suaves",
        "Bob por debajo del mentón",
        "Ondas abiertas y raya al medio o ladeada",
        "Recogidos con algo de volumen en la coronilla, sin exagerar",
      ],
      avoid: [
        "Volumen muy inflado a la altura de los pómulos",
        "Flequillo recto y pesado que tape la frente por completo",
        "Cortes geométricos que inventen ángulos que no tienes",
      ],
    },
    glasses: {
      intro: "Casi todas las monturas te valen si guardan proporción con el ancho de la cara.",
      suits: [
        "Ovaladas y ligeramente más anchas que el pómulo",
        "Wayfarer suave",
        "Monturas finas de metal",
        "Cat-eye discreto",
      ],
      avoid: [
        "Monturas enormes que se salgan mucho de la sien",
        "Gafas minúsculas que se pierdan en el centro de la cara",
      ],
    },
    earrings: {
      intro: "Casi cualquier pendiente te sienta. Elige el tamaño según el peinado.",
      suits: ["Aro medio", "Gota suave", "Botón con un poco de brillo"],
      avoid: ["Piezas tan grandes que tapen la mandíbula"],
    },
    makeup: {
      blush: "Aplica el rubor en la manzana del pómulo y fúndelo hacia la sien, sin bajar a la mandíbula.",
      contour: "Una sombra muy suave bajo el pómulo basta. No necesitas estrechar la frente ni la mandíbula.",
      highlight: "Un punto de luz en lo alto del pómulo, en el arco de la ceja y en el centro del mentón.",
    },
  },
  round: {
    id: "round",
    name: "Redondo",
    summary:
      "El largo y el ancho se parecen, las mejillas son llenas y la mandíbula es curva. El objetivo es sumar altura y evitar una línea horizontal a la altura de la barbilla.",
    signs: [
      "La cara es casi tan ancha como larga",
      "Los pómulos y las mejillas marcan la anchura",
      "El mentón es corto y redondeado",
    ],
    hair: {
      intro: "Busca altura en la coronilla y un largo que pase la mandíbula. La raya ladeada rompe la simetría.",
      suits: [
        "Capas largas que empiecen debajo del mentón",
        "Volumen en la coronilla, no en los lados",
        "Raya ladeada profunda",
        "Ondas sueltas desde la mandíbula hacia abajo",
      ],
      avoid: [
        "Bob justo a la altura de la barbilla",
        "Rizos cerrados a la altura de las mejillas",
        "Flequillo recto y corto que redondee aún más",
      ],
    },
    glasses: {
      intro: "Una montura con ángulo o con más altura que anchura alarga la cara.",
      suits: [
        "Rectangulares y cuadradas de esquina suave",
        "Cat-eye que suba hacia la sien",
        "Monturas con el puente alto",
      ],
      avoid: [
        "Redondas pequeñas, que repiten la curva",
        "Monturas muy bajas y anchas",
      ],
    },
    earrings: {
      intro: "Un pendiente largo alarga la cara. El redondo pequeño la repite.",
      suits: ["Gota alargada", "Hilo fino", "Aro ovalado vertical"],
      avoid: ["Botón redondo", "Aro muy circular junto a la mejilla"],
    },
    makeup: {
      blush: "Súbelo en diagonal desde debajo del pómulo hacia la sien, no en el centro de la mejilla.",
      contour: "Oscurece bajo el pómulo y, muy suave, a los lados de la frente y de la mandíbula para alargar.",
      highlight: "En el centro de la frente, el puente de la nariz y el mentón, en vertical.",
    },
  },
  square: {
    id: "square",
    name: "Cuadrado",
    summary:
      "Frente, pómulos y mandíbula tienen un ancho parecido y la línea de la mandíbula es marcada. Lo que mejor te sienta es lo que suaviza el ángulo, no lo que lo copia.",
    signs: [
      "La mandíbula es ancha y bastante recta",
      "La frente no es más estrecha que la mandíbula",
      "El largo de la cara no se dispara",
    ],
    hair: {
      intro: "Las ondas, las capas y un flequillo ladeado redondean la mandíbula. El corte a tijera recta, a esa misma altura, la subraya.",
      suits: [
        "Ondas por debajo de la mandíbula",
        "Flequillo cortina o ladeado",
        "Capas que empiecen en el pómulo",
        "Melena larga con movimiento en las puntas",
      ],
      avoid: [
        "Bob recto que termine en la mandíbula",
        "Raya al medio con pelo liso y sin capas",
        "Recogidos muy tirantes que dejen la mandíbula al descubierto y cuadrada",
      ],
    },
    glasses: {
      intro: "Curvas y líneas que suben. La montura redonda o el cat-eye contrastan con la mandíbula.",
      suits: [
        "Redondas y ovaladas",
        "Cat-eye",
        "Monturas finas, sin un aro inferior muy grueso",
      ],
      avoid: [
        "Cuadradas y rectangulares anchas",
        "Aros gruesos que dibujen otro cuadrado",
      ],
    },
    earrings: {
      intro: "Las curvas suavizan la mandíbula. El ángulo la subraya.",
      suits: ["Aro redondo", "Gota", "Pieza ovalada"],
      avoid: ["Pendiente cuadrado", "Geometría muy marcada"],
    },
    makeup: {
      blush: "En redondo sobre la manzana, fundido hacia arriba, para suavizar el ángulo.",
      contour: "Solo en la esquina de la mandíbula, en círculo pequeño, y bajo el pómulo. No alargues una línea recta.",
      highlight: "En lo alto del pómulo, para llevar la mirada al centro y no a la esquina de la mandíbula.",
    },
  },
  rectangle: {
    id: "rectangle",
    name: "Rectangular",
    summary:
      "La cara es claramente más larga que ancha, con frente y mandíbula de un ancho similar. Conviene acortar visualmente y dar anchura a los lados.",
    signs: [
      "Frente alta y mentón alargado",
      "Pómulos, frente y mandíbula en una anchura parecida",
      "La cara se ve estrecha de frente",
    ],
    hair: {
      intro: "El flequillo y el volumen lateral acortan y ensanchan. El pelo lacio muy largo, sin capas, suma aún más largo.",
      suits: [
        "Flequillo cortina o recto que cubra parte de la frente",
        "Ondas a la altura del hombro",
        "Capas alrededor de la mandíbula",
        "Volumen a los lados, no solo en la coronilla",
      ],
      avoid: [
        "Pelo muy largo, liso y sin capas",
        "Recogidos altos que despejen toda la frente",
        "Raya al medio con mucho volumen arriba",
      ],
    },
    glasses: {
      intro: "Monturas con altura y un poco de anchura. Cuanto más altas, más acortan la cara.",
      suits: [
        "Aviador y pantos",
        "Redondas de tamaño medio-grande",
        "Monturas altas que ocupen frente",
      ],
      avoid: [
        "Rectángulos estrechos y alargados",
        "Monturas muy pequeñas y bajas",
      ],
    },
    earrings: {
      intro: "Un pendiente corto y un poco ancho acorta la cara. El hilo largo la alarga más.",
      suits: ["Botón con volumen", "Aro medio", "Pieza horizontal suave"],
      avoid: ["Gota muy larga", "Hilo fino que baje mucho"],
    },
    makeup: {
      blush: "En horizontal sobre el pómulo, para ensanchar.",
      contour: "En la raíz del pelo, a lo largo de la frente, y un toque bajo el mentón. No oscurezcas los lados.",
      highlight: "En los pómulos, de sien a sien, y no en el centro de la frente.",
    },
  },
  heart: {
    id: "heart",
    name: "Corazón",
    summary:
      "La frente es la zona más ancha y la cara se estrecha hacia un mentón pequeño. El equilibrio está en dar peso de la mandíbula hacia abajo y no sumar más volumen arriba.",
    signs: [
      "Frente ancha o entradas despejadas",
      "Pómulos marcados",
      "Mentón estrecho, a veces en punta",
    ],
    hair: {
      intro: "Un largo que llegue al mentón o lo pase, con volumen abajo. Arriba, mejor calma.",
      suits: [
        "Bob a la altura del mentón con puntas hacia dentro o en onda",
        "Melena con capas desde la mandíbula",
        "Raya ladeada que tape un poco la frente",
        "Volumen en las puntas, no en la coronilla",
      ],
      avoid: [
        "Mucho volumen arriba y nada abajo",
        "Flequillo muy corto que descubra toda la frente ancha",
        "Pelo pegado al cráneo con un recogido tirante",
      ],
    },
    glasses: {
      intro: "Monturas más ligeras arriba y con un poco de presencia abajo, o un aviador que no ensanche la sien.",
      suits: [
        "Aviador",
        "Ovaladas con el aro inferior un poco más visible",
        "Monturas sin aro o con el aro superior fino",
      ],
      avoid: [
        "Browline gruesa y muy ancha",
        "Cat-eye exagerado que suba aún más la sien",
      ],
    },
    earrings: {
      intro: "El peso abajo equilibra la frente ancha. Arriba, mejor ligero.",
      suits: ["Gota", "Triángulo invertido suave", "Aro que se abra hacia abajo"],
      avoid: ["Pieza muy ancha junto a la sien", "Botón que suba el peso"],
    },
    makeup: {
      blush: "Bajo el pómulo, un poco más abajo de lo habitual, para bajar la mirada.",
      contour: "En las sienes, en forma de media luna suave, y nada en el mentón si ya es estrecho.",
      highlight: "En el centro del mentón y justo debajo del pómulo, para ensanchar la parte baja.",
    },
  },
  diamond: {
    id: "diamond",
    name: "Diamante",
    summary:
      "Los pómulos son el punto más ancho. Frente y mandíbula son más estrechas. Conviene abrir la frente y el mentón y no sumar más ancho en el pómulo.",
    signs: [
      "Pómulos altos y marcados",
      "Frente más estrecha que el pómulo",
      "Mentón estrecho",
    ],
    hair: {
      intro: "Textura a la altura de la frente y del mentón. El volumen justo en el pómulo acentúa lo que ya es ancho.",
      suits: [
        "Flequillo cortina que ensanche la frente",
        "Bob que termine justo bajo el mentón",
        "Capas cortas alrededor de la frente",
        "Ondas que abran las puntas",
      ],
      avoid: [
        "Pelo liso pegado y raya al medio muy tirante",
        "Volumen inflado solo a la altura del pómulo",
        "Recogidos que dejen los pómulos como único ancho",
      ],
    },
    glasses: {
      intro: "Ovaladas, cat-eye o con detalle en la ceja. La montura debe ser más ancha que el punto estrecho de la frente.",
      suits: [
        "Cat-eye",
        "Ovaladas",
        "Monturas con el aro superior marcado y ceja cubierta",
      ],
      avoid: [
        "Monturas muy estrechas",
        "Gafas sin aro diminutas que se hundan entre los pómulos",
      ],
    },
    earrings: {
      intro: "Un pendiente discreto deja el pómulo en paz. Lo muy ancho suma aún más a los lados.",
      suits: ["Gota fina", "Botón pequeño", "Hilo corto"],
      avoid: ["Aro muy ancho a la altura del pómulo", "Pieza horizontal grande"],
    },
    makeup: {
      blush: "Justo debajo del pómulo, no encima: así no ensanchas más el punto alto.",
      contour: "Una sombra corta bajo el pómulo, fundida hacia la oreja, sin tocar la sien.",
      highlight: "En el centro de la frente y en el mentón, los dos puntos estrechos.",
    },
  },
  triangle: {
    id: "triangle",
    name: "Triangular",
    summary:
      "La mandíbula es más ancha que la frente. El peso visual hay que subirlo: volumen arriba, línea limpia en la mandíbula.",
    signs: [
      "Mandíbula ancha",
      "Frente más estrecha",
      "La cara se abre hacia el mentón",
    ],
    hair: {
      intro: "Volumen en la coronilla y en las sienes. Las capas que terminan en la mandíbula la ensanchan todavía más.",
      suits: [
        "Volumen en la coronilla y flequillo con cuerpo",
        "Capas que empiecen arriba y se aligeren antes de la mandíbula",
        "Melena larga que pase la mandíbula sin acabar en ella",
        "Raya ladeada con algo de altura",
      ],
      avoid: [
        "Bob recto a la altura de la mandíbula",
        "Pelo liso sin volumen arriba",
        "Puntas hacia fuera justo en la línea de la mandíbula",
      ],
    },
    glasses: {
      intro: "Monturas que suban y que sean más anchas en la ceja que en la base.",
      suits: [
        "Cat-eye",
        "Browline",
        "Mariposa suave",
      ],
      avoid: [
        "Aviador muy bajo y ancho",
        "Monturas que pesen en la parte inferior",
      ],
    },
    earrings: {
      intro: "Sube el interés hacia el lóbulo. Lo ancho abajo ensancha la mandíbula.",
      suits: ["Botón con luz", "Pieza que suba un poco", "Aro pequeño"],
      avoid: ["Gota ancha abajo", "Pendiente que pese junto a la mandíbula"],
    },
    makeup: {
      blush: "Alto, hacia la sien, para ensanchar la frente.",
      contour: "A lo largo de la mandíbula, de la oreja hacia el mentón, para estrecharla.",
      highlight: "En las sienes y en el centro de la frente.",
    },
  },
};
