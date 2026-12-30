import type { LucideIcon } from "lucide-react";

export type StatCardItem = {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
};

type Props = {
  items: StatCardItem[];
  ariaLabel?: string;
};

export default function PackageStats({
  items,
  ariaLabel = "Statistics",
}: Props) {
  return (
    <section
      aria-label={ariaLabel}
      className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4"
    >
      {items.map(({ title, value, description, icon: Icon, iconBg, iconColor }) => (
        <article
          key={title}
          className="flex min-h-[118px] min-w-0 items-center justify-between gap-2 rounded-xl border border-[#E9DFD1] bg-[#FFFCF7] p-3 shadow-[0_4px_18px_rgba(48,40,33,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:min-h-[145px] sm:gap-4 sm:rounded-2xl sm:p-5 lg:p-6"
        >
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-[#81776D] sm:text-sm">
              {title}
            </p>
            <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#302821] sm:mt-2 sm:text-4xl">
              {value}
            </h3>
            <p className="mt-1 hidden text-xs text-[#9A8E81] sm:mt-2 sm:block">
              {description}
            </p>
          </div>

          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-12 lg:size-14 ${iconBg}`}
          >
            <Icon size={18} className={iconColor} strokeWidth={1.8} />
          </div>
        </article>
      ))}
    </section>
  );
}
