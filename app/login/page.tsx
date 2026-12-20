import { Suspense } from "react";
import LoginForm from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Cuenta</p>
      <h1 className="mt-2 font-serif text-4xl">Entrar</h1>
      <p className="mt-3 text-neutral-600">Tu ficha te espera en cualquier dispositivo donde entres.</p>
      <div className="mt-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
