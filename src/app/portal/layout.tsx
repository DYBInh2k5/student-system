import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import PortalShell, { PortalUser } from "@/components/PortalShell";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/");
  }

  return <PortalShell user={user as PortalUser}>{children}</PortalShell>;
}
