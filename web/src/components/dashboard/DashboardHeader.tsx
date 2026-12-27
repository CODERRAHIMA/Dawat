"use client";

import Link from "next/link";
import { Home } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  type Role,
} from "@/components/dashboard/DashboardSidebar";

export default function DashboardHeader({ role }: { role: Role }) {

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-[#E6DDD0] bg-[#FAF7F2]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <SidebarTrigger className="size-8 shrink-0 rounded-lg border border-[#E6DDD0] bg-white text-[#2B241E] transition-colors hover:border-[#B08D57]/40 md:hidden" />

      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase leading-none tracking-[0.16em] text-[#7D5E2E]">
          {role} Portal
        </p>
      </div>

      <Link
        href="/"
        aria-label="Back to Home"
        className="group ml-auto inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E6DDD0] bg-white/80 px-3.5 py-1.5 text-sm font-medium text-[#4A4037] transition-colors hover:border-[#B08D57]/45 hover:bg-[#B08D57]/10 hover:text-[#2B241E]"
      >
        <Home className="size-3.5 text-[#7D5E2E] transition-transform group-hover:-translate-x-0.5" />
        <span className="hidden sm:inline">Back to Home</span>
      </Link>
    </header>
  );
}
