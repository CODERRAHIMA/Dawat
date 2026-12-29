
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
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.title}
            className="flex min-h-[145px] items-center justify-between rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-[0_4px_18px_rgba(48,40,33,0.035)] transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <div>
              <p className="text-sm font-medium text-[#81776D]">
                {stat.title}
              </p>

              <h3 className="mt-2 font-serif text-4xl font-bold text-[#302821]">
                {stat.value}
              </h3>

              <p className="mt-2 text-xs text-[#9A8E81]">
                {stat.description}
              </p>
            </div>

            <div
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${stat.iconBg}`}
            >
              <Icon size={26} className={stat.iconColor} strokeWidth={1.8} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
