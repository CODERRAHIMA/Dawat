"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface RevenuePoint {
  month: string;
  revenue: number;
  count?: number;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatMonthLabel(raw: string) {
  const parts = raw.split("-");
  const monthIdx = Number(parts[1]) - 1;
  if (parts.length === 2 && monthIdx >= 0 && monthIdx < 12) {
    return MONTH_NAMES[monthIdx];
  }
  return raw;
}

function formatYAxis(value: number) {
  if (value >= 1000) {
    const k = value / 1000;
    return `৳${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return `৳${value}`;
}

interface RevenueAreaChartCardProps {
  title?: string;
  subtitle?: string;
  data: RevenuePoint[];
  emptyText?: string;
}

export default function RevenueAreaChartCard({
  title = "Revenue & Booking Trends",
  subtitle = "Monthly verified revenue received",
  data,
  emptyText = "No paid revenue recorded yet.",
}: RevenueAreaChartCardProps) {
  const chartData = data.map((item) => ({
    ...item,
    label: formatMonthLabel(item.month),
  }));

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7]">
      <div className="border-b border-[#E9DFD1] bg-[#F5EBDD]/60 px-5 py-4">
        <h2 className="font-serif text-lg font-bold text-[#302821]">{title}</h2>
        {subtitle && <p className="text-xs text-[#6F655B]">{subtitle}</p>}
      </div>

      {chartData.length === 0 ? (
        <p className="px-5 py-16 text-center text-sm text-[#6F655B]">
          {emptyText}
        </p>
      ) : (
        <div className="p-5">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="caterRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B77945" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#B77945" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical={false}
                  stroke="#E9DFD1"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: "#81776D" }}
                  tickLine={{ stroke: "#81776D" }}
                  tick={{ fill: "#6F655B", fontSize: 12 }}
                />
                <YAxis
                  axisLine={{ stroke: "#81776D" }}
                  tickLine={{ stroke: "#81776D" }}
                  tick={{ fill: "#6F655B", fontSize: 12 }}
                  tickFormatter={formatYAxis}
                  width={56}
                />
                <Tooltip
                  formatter={(value) => [
                    `৳${Number(value ?? 0).toLocaleString("en-US")}`,
                    "Revenue",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E9DFD1",
                    backgroundColor: "#FFFCF7",
                    fontSize: "12px",
                    color: "#302821",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B77945"
                  strokeWidth={2.5}
                  fill="url(#caterRevenueFill)"
                  dot={{ r: 3, fill: "#B77945", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#8F5A2C" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
