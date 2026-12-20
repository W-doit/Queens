import RegistrationForm from "@/components/auth/registration-form";

export default function RegistroPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Cuenta</p>
      <h1 className="mt-2 font-serif text-4xl">Crear cuenta</h1>
      <p className="mt-3 text-neutral-600">
        Si acabas de hacer la cita, la guardamos al registrarte. No hay correo de recuperación: la contraseña se cambia dentro de la cuenta.
      </p>
      <div className="mt-8">
        <RegistrationForm />
      </div>
    </div>
  );
}
