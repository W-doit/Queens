export default function ContactoPage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Estudio</p>
      <h1 className="mt-2 font-serif text-5xl">Contacto</h1>
      <p className="mt-6 text-neutral-700">
        Queens es un estudio de estilismo en el teléfono. La cita se hace sola, con la cámara y unas preguntas. Si quieres escribir al estudio, usa el correo del proyecto.
      </p>
      <p className="mt-4 text-neutral-700">
        <a className="underline underline-offset-4" href="mailto:hola@queens.studio">
          hola@queens.studio
        </a>
      </p>
    </div>
  );
}
