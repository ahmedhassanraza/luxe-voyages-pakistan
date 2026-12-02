"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

const gold = "#C6A15B";
const forest = "#1F4A40";
const clay = "#B36A4C";
const ink = "#141B18";

function currencyTick(value: number) {
  if (value >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${value}`;
}

export function RevenueChart({ data }: { data: { month: string; revenue: number; bookings: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={gold} stopOpacity={0.32} />
            <stop offset="100%" stopColor={gold} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#141B18" strokeOpacity={0.07} vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: "#141B1899" }}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#141B1899" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={currencyTick}
          width={54}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 4,
            border: "1px solid #141B1814",
            fontSize: 11,
            fontFamily: "inherit",
            boxShadow: "0 12px 40px rgba(20,27,24,0.12)",
          }}
          formatter={(value: number, name: string) =>
            name === "revenue" ? [formatCurrency(value), "Revenue"] : [value, "Bookings"]
          }
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke={forest}
          strokeWidth={1.8}
          fill="url(#revFill)"
          dot={{ r: 2.5, fill: forest, strokeWidth: 0 }}
          activeDot={{ r: 4, fill: gold, strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BookingsChart({ data }: { data: { month: string; bookings: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#141B18" strokeOpacity={0.07} vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: "#141B1899" }}
          axisLine={false}
          tickLine={false}
          dy={6}
        />
        <YAxis tick={{ fontSize: 10, fill: "#141B1899" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          cursor={{ fill: "#141B1808" }}
          contentStyle={{
            borderRadius: 4,
            border: "1px solid #141B1814",
            fontSize: 11,
            boxShadow: "0 12px 40px rgba(20,27,24,0.12)",
          }}
          formatter={(value: number) => [value, "Bookings"]}
        />
        <Bar dataKey="bookings" fill={gold} radius={[3, 3, 0, 0]} maxBarSize={34} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const pieColors = [forest, gold, clay, "#4E7A6C", "#8A7A5C", "#2B3F38"];

export function CategoryChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={pieColors[i % pieColors.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: 4,
            border: "1px solid #141B1814",
            fontSize: 11,
            boxShadow: "0 12px 40px rgba(20,27,24,0.12)",
          }}
          formatter={(value: number) => [`${value} bookings`, "Total"]}
        />
        <Legend
          iconType="circle"
          iconSize={7}
          wrapperStyle={{ fontSize: 10, color: ink, paddingTop: 8 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
