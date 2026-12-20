import { buildSheet, type StyleProfile } from "@/lib/style";
import { colorimetryChoices, levelLabel } from "@/lib/style/color";
import { hairColorBySeason } from "@/lib/style/hair-color";

export default function StyleSheet({ profile }: { profile: StyleProfile }) {
  const sheet = buildSheet(profile);
  const missing = [
    !sheet.face ? "la forma del rostro" : null,
    !sheet.season ? "la estación de color" : null,
    !sheet.body ? "la silueta" : null,
  ].filter(Boolean);

  if (missing.length === 3) {
    return (
      <p className="text-neutral-600">
        Todavía no hay una ficha. La cita recorre el rostro, el color y el cuerpo, y deja el resultado aquí.
      </p>
    );
  }

  return (
    <div className="space-y-12">
      {missing.length > 0 ? (
        <p className="text-sm text-neutral-600">Falta {missing.join(" y ")}. Puedes completarlos en la cita.</p>
      ) : null}

      {sheet.face ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Rostro</p>
          <h2 className="font-serif text-4xl">{sheet.face.name}</h2>
          <p className="text-neutral-700">{sheet.face.summary}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-600">
            {sheet.face.signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {sheet.season ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Colorimetría</p>
          <h2 className="font-serif text-4xl">{sheet.season.name}</h2>
          <p className="text-sm text-neutral-500">
            {sheet.season.family} · subtono {sheet.season.undertone === "Cálida" ? "cálido" : "frío"}
            {profile.colorimetry
              ? ` · nivel ${levelLabel(profile.colorimetry.family, profile.colorimetry.depth)}`
              : ""}
          </p>
          {profile.colorimetry ? <p className="text-sm text-neutral-600">{colorimetryChoices(profile.colorimetry)}</p> : null}
          <p className="text-neutral-700">{sheet.season.summary}</p>
          {profile.skinAgrees === false ? (
            <p className="rounded-2xl bg-white px-4 py-3 text-sm text-neutral-600">
              Tus respuestas de piel no coinciden del todo con los paños. Dejamos la estación de los colores que elegiste junto a la cara. Si dudas, repite el test junto a una ventana.
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sheet.season.palette.map((color) => (
              <div key={color.hex} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
                <div className="h-16" style={{ backgroundColor: color.hex }} />
                <p className="px-3 py-2 text-sm">{color.name}</p>
              </div>
            ))}
          </div>
          <p className="text-neutral-700">
            <span className="font-medium">Metales. </span>
            {sheet.season.metals}
          </p>
          <Advice title="Colores que te apagan" items={sheet.season.avoid} />
        </section>
      ) : null}

      {sheet.face ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Cortes de pelo</p>
          <p className="text-neutral-700">{sheet.face.hair.intro}</p>
          <Advice title="Te sienta" items={sheet.face.hair.suits} />
          <Advice title="Mejor evitar" items={sheet.face.hair.avoid} />
        </section>
      ) : null}

      {sheet.season ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Color de pelo y mechas</p>
          <p className="text-neutral-700">{hairColorBySeason[sheet.season.id].note}</p>
          <Advice title="Tonos que te iluminan" items={hairColorBySeason[sheet.season.id].suits} />
          <Advice title="Tonos a evitar" items={hairColorBySeason[sheet.season.id].avoid} />
        </section>
      ) : null}

      {sheet.face ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Gafas</p>
          <p className="text-neutral-700">{sheet.face.glasses.intro}</p>
          <Advice title="Monturas" items={sheet.face.glasses.suits} />
          <Advice title="Mejor evitar" items={sheet.face.glasses.avoid} />
        </section>
      ) : null}

      {sheet.face ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Pendientes</p>
          <p className="text-neutral-700">{sheet.face.earrings.intro}</p>
          <Advice title="Te sienta" items={sheet.face.earrings.suits} />
          <Advice title="Mejor evitar" items={sheet.face.earrings.avoid} />
        </section>
      ) : null}

      {sheet.season && sheet.face ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Maquillaje</p>
          <p className="text-neutral-700">
            <span className="font-medium">Labios. </span>
            {sheet.season.lipstick}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Ojos. </span>
            {sheet.season.eyeshadow}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Color de rubor. </span>
            {sheet.season.blush}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Dónde va el rubor. </span>
            {sheet.face.makeup.blush}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Contorno. </span>
            {sheet.face.makeup.contour}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Luz. </span>
            {sheet.face.makeup.highlight}
          </p>
        </section>
      ) : null}

      {sheet.body ? (
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Cuerpo y ropa</p>
          <h2 className="font-serif text-4xl">{sheet.body.name}</h2>
          <p className="text-neutral-700">{sheet.body.summary}</p>
          <p className="text-neutral-700">
            <span className="font-medium">Escotes. </span>
            {sheet.body.necklines}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Cintura. </span>
            {sheet.body.waist}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Pantalón. </span>
            {sheet.body.pants}
          </p>
          <p className="text-neutral-700">
            <span className="font-medium">Faldas. </span>
            {sheet.body.skirts}
          </p>
          <Advice title="Mejor evitar" items={sheet.body.avoid} />
        </section>
      ) : null}

      <p className="text-xs text-neutral-500">
        Queens lee proporciones y respuestas. No sustituye a una estilista en persona ni es un consejo médico.
      </p>
    </div>
  );
}

function Advice({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-neutral-950">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
