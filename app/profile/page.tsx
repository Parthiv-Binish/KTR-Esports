import { redirect } from "next/navigation";
import { requireAuthConfiguration } from "@/lib/auth/server";
import { ensurePlayerAccount } from "@/lib/auth/ensure-player";
import { ProfileEditor } from "@/components/profile-editor";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { data } = await requireAuthConfiguration().getSession();
  if (!data?.user) redirect("/auth/sign-in?redirectTo=/profile");
  const account = await ensurePlayerAccount(data.user);
  return <ProfileEditor initialProfile={account.profile} role={account.role} />;
}