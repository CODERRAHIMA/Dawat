
import {
  Package,
  CheckCircle2,
  FileEdit,
  EyeOff,
} from "lucide-react";

import type { ManagerPackage } from "@/lib/package-options";

type Props = {
  packages: ManagerPackage[];
};

export default function PackageStats({ packages }: Props) {
  const total = packages.length;

  const published = packages.filter(
    (pkg) => pkg.status === "PUBLISHED" && pkg.isActive
  ).length;

  const drafts = packages.filter(
    (pkg) => pkg.status === "DRAFT"
  ).length;

  const unavailable = packages.filter(
    (pkg) => pkg.status === "PUBLISHED" && !pkg.isActive
  ).length;

  const stats = [
    {
      title: "Total Packages",
      value: total,
      description: "All your catering packages",
      icon: Package,
      iconBg: "bg-[#F5EBDD]",
      iconColor: "text-[#A66B37]",
    },
    {
      title: "Published",
      value: published,
      description: "Currently available packages",
      icon: CheckCircle2,
      iconBg: "bg-[#E8F0E5]",
      iconColor: "text-[#557A48]",
    },
    {
      title: "Draft",
      value: drafts,
      description: "Waiting to be published",
      icon: FileEdit,
      iconBg: "bg-[#FDF0DD]",
      iconColor: "text-[#B77945]",
    },
    {
      title: "Unavailable",
      value: unavailable,
      description: "Currently hidden packages",
      icon: EyeOff,
      iconBg: "bg-[#EEEAE5]",
      iconColor: "text-[#81776D]",
    },
  ];

  return (
    <section
      aria-label="Package statistics"
      className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.title}
            className="flex min-h-[118px] min-w-0 items-center justify-between gap-2 rounded-xl border border-[#E9DFD1] bg-[#FFFCF7] p-3 shadow-[0_4px_18px_rgba(48,40,33,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:min-h-[145px] sm:gap-4 sm:rounded-2xl sm:p-5 lg:p-6"
          >
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-[#81776D] sm:text-sm">
                {stat.title}
              </p>

              <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#302821] sm:mt-2 sm:text-4xl">
                {stat.value}
              </h3>

              <p className="mt-1 hidden text-xs text-[#9A8E81] sm:mt-2 sm:block">
                {stat.description}
              </p>
            </div>

            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-12 lg:size-14 ${stat.iconBg}`}
            >
              <Icon size={18} className={stat.iconColor} strokeWidth={1.8} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
