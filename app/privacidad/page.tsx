export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-xl space-y-4 px-5 py-16 text-neutral-700">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Estudio</p>
      <h1 className="font-serif text-5xl text-neutral-950">Privacidad</h1>
      <p>
        La cámara analiza la cara en tu teléfono. No subimos la foto ni los puntos del rostro. A tu cuenta solo llega la forma: ovalada, redonda, cuadrada u otra.
      </p>
      <p>
        La cuenta guarda tu nombre, tu correo, la contraseña cifrada y la ficha: forma de rostro, estación de color y silueta. No hay medidas del cuerpo en el servidor si las usas solo para calcular.
      </p>
      <p>
        La ficha sin cuenta vive en este navegador hasta que la borres. Cerrar sesión no la borra del teléfono.
      </p>
    </div>
  );
}
