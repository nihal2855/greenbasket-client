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

const PIE_COLORS = [
    "#15803d",
    "#22c55e",
    "#0284c7",
    "#d97706",
    "#6366f1",
    "#dc2626",
    "#64748b",
];

function EmptyChartBox({ message = "No data available yet" }) {
    return (
        <div className="h-64 flex items-center justify-center rounded-xl border border-dashed border-[#dcece0] bg-[#f8faf8] text-sm font-medium text-[#6b7280] px-4 text-center">
            {message}
        </div>
    );
}

export function StatusBarChart({ data = [], title = "Orders by Status", subtitle }) {
    const hasData = Array.isArray(data) && data.some((d) => Number(d?.count) > 0);

    return (
        <div className="rounded-2xl border border-[#dcece0] bg-white p-5 sm:p-6 shadow-xs h-full flex flex-col">
            <div className="mb-4">
                <h2 className="text-base font-extrabold text-[#111827]">{title}</h2>
                {subtitle && <p className="text-xs text-[#4b5563] mt-0.5">{subtitle}</p>}
            </div>
            {hasData ? (
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5efe8" />
                            <XAxis
                                dataKey="status"
                                tick={{ fontSize: 11, fill: "#4b5563" }}
                                axisLine={{ stroke: "#dcece0" }}
                                tickLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 11, fill: "#4b5563" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #dcece0",
                                    boxShadow: "0 10px 20px -10px rgba(17,24,39,0.18)",
                                    fontSize: "12px",
                                }}
                            />
                            <Bar dataKey="count" name="Orders" fill="#15803d" radius={[8, 8, 0, 0]} maxBarSize={48} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyChartBox message="Order breakdown will appear once orders are placed." />
            )}
        </div>
    );
}

export function StatusPieChart({ data = [], title = "Breakdown", subtitle }) {
    const filtered = (Array.isArray(data) ? data : []).filter((item) => Number(item?.value) > 0);

    return (
        <div className="rounded-2xl border border-[#dcece0] bg-white p-5 sm:p-6 shadow-xs h-full flex flex-col">
            <div className="mb-4">
                <h2 className="text-base font-extrabold text-[#111827]">{title}</h2>
                {subtitle && <p className="text-xs text-[#4b5563] mt-0.5">{subtitle}</p>}
            </div>
            {filtered.length > 0 ? (
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={filtered}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="46%"
                                innerRadius={52}
                                outerRadius={82}
                                paddingAngle={3}
                            >
                                {filtered.map((entry, idx) => (
                                    <Cell
                                        key={entry.name}
                                        fill={entry.color || PIE_COLORS[idx % PIE_COLORS.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #dcece0",
                                    fontSize: "12px",
                                }}
                            />
                            <Legend wrapperStyle={{ fontSize: "12px" }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyChartBox message="No statistics to chart yet." />
            )}
        </div>
    );
}

export function RevenueAreaChart({ data = [], title = "Monthly Revenue", subtitle }) {
    const hasData = Array.isArray(data) && data.length > 0;

    return (
        <div className="rounded-2xl border border-[#dcece0] bg-white p-5 sm:p-6 shadow-xs h-full flex flex-col">
            <div className="mb-4">
                <h2 className="text-base font-extrabold text-[#111827]">{title}</h2>
                {subtitle && <p className="text-xs text-[#4b5563] mt-0.5">{subtitle}</p>}
            </div>
            {hasData ? (
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                            <defs>
                                <linearGradient id="gbRevenueFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#15803d" stopOpacity={0.28} />
                                    <stop offset="95%" stopColor="#15803d" stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5efe8" />
                            <XAxis
                                dataKey="period"
                                tick={{ fontSize: 11, fill: "#4b5563" }}
                                axisLine={{ stroke: "#dcece0" }}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fontSize: 11, fill: "#4b5563" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                formatter={(val) => [`৳${Number(val || 0).toLocaleString("en-BD")}`, "Revenue"]}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #dcece0",
                                    fontSize: "12px",
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#15803d"
                                strokeWidth={2.5}
                                fillOpacity={1}
                                fill="url(#gbRevenueFill)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <EmptyChartBox message="Paid transactions will plot your monthly revenue trend here." />
            )}
        </div>
    );
}
