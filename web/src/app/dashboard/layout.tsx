import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import DashboardSidebar, {
  type Role,
} from "@/components/dashboard/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

export const instant = false;

function normalizeRole(rawRole?: string | null): Role {
  const value = rawRole?.toLowerCase();
  if (value === "admin") return "admin";
  if (value === "manager") return "manager";
  return "customer";
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = normalizeRole((session.user as { role?: string }).role);

  return (
    <SidebarProvider>
      <DashboardSidebar role={role} user={session.user} />

      <SidebarInset className="min-w-0 overflow-x-hidden bg-[#F7F5EF]">
        <DashboardHeader role={role} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
