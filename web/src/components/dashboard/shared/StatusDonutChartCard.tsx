"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export interface DonutDatum {
  label: string;
  value: number;
}

const SLICE_COLORS = [
  "#B77945",
  "#557A48",
  "#8F5A2C",
  "#3B82A6",
  "#A66B37",
  "#81776D",
];

interface StatusDonutChartCardProps {
  title: string;
  subtitle?: string;
  items: DonutDatum[];
  emptyText?: string;
}

export default function StatusDonutChartCard({
  title,
  subtitle,
  items,
  emptyText = "No data recorded yet.",
}: StatusDonutChartCardProps) {
  const validItems = items.filter((item) => item.value > 0);
  const total = validItems.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
      <div className="border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
        <h2 className="font-serif text-lg font-bold text-[#302821]">{title}</h2>
        {subtitle && <p className="text-xs text-[#6F655B]">{subtitle}</p>}
      </div>

      {validItems.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-[#6F655B]">
          {emptyText}
        </p>
      ) : (
        <div className="p-5">
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={validItems}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="#FFFCF7"
                  strokeWidth={2}
                >
                  {validItems.map((entry, idx) => (
                    <Cell
                      key={entry.label}
                      fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    Number(value ?? 0).toLocaleString("en-US"),
                    "Bookings",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E9DFD1",
                    backgroundColor: "#FFFCF7",
                    fontSize: "12px",
                    color: "#302821",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-serif text-2xl font-bold text-[#302821]">
                {total}
              </span>
              <span className="text-[11px] font-medium text-[#81776D]">
                Total
              </span>
            </div>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#EFE8DB] pt-4 text-xs">
            {validItems.map((entry, idx) => (
              <li
                key={entry.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-[#6F655B]">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length],
                    }}
                  />
                  <span className="truncate">{entry.label}</span>
                </span>
                <span className="shrink-0 font-semibold text-[#302821]">
                  {entry.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
