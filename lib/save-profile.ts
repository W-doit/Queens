import { type StyleProfile } from "./style/types";

export async function saveProfile(profile: StyleProfile) {
  const response = await fetch("/api/perfil", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "No se pudo guardar la ficha.");
  }
  return data.profile;
}
