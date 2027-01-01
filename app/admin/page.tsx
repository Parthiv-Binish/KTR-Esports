import { redirect } from "next/navigation";
import { PlatformWorkspace } from "@/components/platform-workspace";
import { getActor } from "@/lib/access";

export default async function AdminPage(){
  const actor=await getActor();
  if(!actor||!["moderator","admin","super_admin"].includes(actor.role))redirect("/");
  return <PlatformWorkspace kind="admin"/>;
}
