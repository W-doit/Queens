import FichaView from "@/components/ficha/ficha-view";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function FichaPage() {
  const user = await getCurrentUser();
  return (
    <FichaView
      accountName={user?.name ?? null}
      saved={
        user?.profile
          ? {
              faceShape: user.profile.faceShape,
              season: user.profile.season,
              bodyShape: user.profile.bodyShape,
              skinAgrees: user.profile.skinAgrees,
            }
          : null
      }
    />
  );
}
