"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Compass,
  CreditCard,
  LayoutDashboard,
  Package,
  Tags,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import DashboardUser from "@/components/dashboard/DashboardUser";

export type Role = "customer" | "manager" | "admin";

type NavItem = {
  label: string;
  title: string;
  href: string;
  icon: LucideIcon;
};

const NAV: Record<Role, NavItem[]> = {
  customer: [
    {
      label: "Overview",
      title: "Dashboard Overview",
      href: "/dashboard/customer/overview",
      icon: LayoutDashboard,
    },
    {
      label: "Explore Packages",
      title: "Explore Catering Packages",
      href: "/dashboard/customer/packages",
      icon: Compass,
    },
    {
      label: "My Bookings",
      title: "My Bookings",
      href: "/dashboard/customer/bookings",
      icon: CalendarCheck,
    },
    {
      label: "Profile",
      title: "Profile Management",
      href: "/dashboard/customer/profile",
      icon: UserRound,
    },
  ],

  manager: [
    {
      label: "Overview",
      title: "Dashboard Overview",
      href: "/dashboard/manager/overview",
      icon: LayoutDashboard,
    },
    {
      label: "Packages",
      title: "Manage Catering Packages",
      href: "/dashboard/manager/packages",
      icon: Package,
    },
    {
      label: "Booking Requests",
      title: "Manage Booking Requests",
      href: "/dashboard/manager/bookings",
      icon: ClipboardList,
    },
    {
      label: "Events",
      title: "Manage Confirmed Events",
      href: "/dashboard/manager/events",
      icon: CalendarDays,
    },
    {
      label: "Payments & Revenue",
      title: "Payment & Revenue Overview",
      href: "/dashboard/manager/payments",
      icon: Wallet,
    },
    {
      label: "Profile",
      title: "Profile Management",
      href: "/dashboard/manager/profile",
      icon: UserRound,
    },
  ],

  admin: [
    {
      label: "Overview",
      title: "Dashboard Overview",
      href: "/dashboard/admin/overview",
      icon: LayoutDashboard,
    },
    {
      label: "Catering Managers",
      title: "Manage Catering Managers",
      href: "/dashboard/admin/managers",
      icon: ChefHat,
    },
    {
      label: "Customers",
      title: "Manage Customers",
      href: "/dashboard/admin/customers",
      icon: Users,
    },
    {
      label: "Packages",
      title: "Manage Catering Packages",
      href: "/dashboard/admin/packages",
      icon: Package,
    },
    {
      label: "Categories",
      title: "Manage Catering Categories",
      href: "/dashboard/admin/categories",
      icon: Tags,
    },
    {
      label: "Bookings",
      title: "Manage All Bookings",
      href: "/dashboard/admin/bookings",
      icon: CalendarCheck,
    },
    {
      label: "Transactions",
      title: "Manage Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    {
      label: "Profile",
      title: "Profile Management",
      href: "/dashboard/admin/profile",
      icon: UserRound,
    },
  ],
};

const isActive = (role: Role, pathname: string, href: string) =>
  href === `/dashboard/${role}`
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

export function getPageTitle(role: Role, pathname: string) {
  if (/^\/dashboard\/customer\/bookings\/[^/]+$/.test(pathname)) {
    return "Booking Details";
  }

  const match = NAV[role]
    .filter((item) => isActive(role, pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  return match?.title ?? "Dashboard";
}

type DashboardSidebarProps = {
  role: Role;
  user: { name: string; email: string; image?: string | null };
};

export default function DashboardSidebar({
  role,
  user,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-[#E6DDD0] bg-[#F3ECE0] [--sidebar:#F3ECE0]"
    >
      <SidebarHeader className="h-[72px] flex-row items-center justify-between border-b border-[#E6DDD0] px-4 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Link
          href="/"
          aria-label="Dawat home"
          className="transition-opacity hover:opacity-85 group-data-[collapsible=icon]:hidden"
        >
          <Image
            src="/dawat-logo.png"
            alt="Dawat"
            width={96}
            height={52}
            priority
          />
        </Link>

        <SidebarTrigger className="size-8 rounded-lg border border-[#E6DDD0] bg-[#FAF7F2] text-[#2B241E] transition-colors hover:border-[#B08D57]/40 hover:bg-white" />
      </SidebarHeader>

      <SidebarContent className="px-2.5 py-4 group-data-[collapsible=icon]:px-0">
        <SidebarGroup className="p-0 group-data-[collapsible=icon]:items-center">
          <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:items-center">
            {NAV[role].map((item) => {
              const active = isActive(role, pathname, item.href);

              return (
                <SidebarMenuItem
                  key={item.href}
                  className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                >
                  <SidebarMenuButton
                    tooltip={item.label}
                    isActive={active}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                    className={`relative h-10.5 gap-3 rounded-lg px-3 text-[14.5px] transition-all group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0! ${
                      active
                        ? "bg-[#B77945]/18 font-semibold text-[#2B241E] shadow-[inset_0_0_0_1px_rgba(183,121,69,0.28)] hover:bg-[#B77945]/22 hover:text-[#2B241E] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-[#B77945]"
                        : "font-medium text-[#4A4037] hover:bg-[#B08D57]/10 hover:text-[#2B241E]"
                    }`}
                  >
                    <item.icon
                      className={`size-[18px] shrink-0 ${
                        active ? "text-[#98663A]" : "text-[#7D5E2E]"
                      }`}
                    />
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                      {item.label}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-[#E6DDD0] p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <DashboardUser name={user.name} email={user.email} image={user.image} />
      </SidebarFooter>
    </Sidebar>
  );
}
