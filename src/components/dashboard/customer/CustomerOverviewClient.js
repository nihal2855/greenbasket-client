"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Package,
    ShoppingBag,
    XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { StatusPieChart } from "@/components/dashboard/DashboardCharts";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(dateString) {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function CustomerOverviewClient() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadAnalytics() {
            setLoading(true);
            setErrorMsg("");
            try {
                const data = await apiFetch("/api/analytics/customer");
                if (!active) return;
                setStats(data);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to load your dashboard analytics.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadAnalytics();
        return () => {
            active = false;
        };
    }, [reloadTick]);

    if (loading) {
        return <DashboardSkeleton cards={4} />;
    }

    if (errorMsg) {
        return (
            <EmptyState
                icon={AlertCircle}
                title="Could not load overview"
                description={errorMsg}
                actionLabel="Retry"
                onAction={() => setReloadTick((prev) => prev + 1)}
            />
        );
    }

    const totalOrders = Number(stats?.totalOrders || 0);
    const pendingOrders = Number(stats?.pendingOrders || 0);
    const completedOrders = Number(stats?.completedOrders || 0);
    const cancelledOrders = Number(stats?.cancelledOrders || 0);
    const recentOrders = Array.isArray(stats?.recentOrders) ? stats.recentOrders : [];

    const pieData = [
        { name: "Active / Pending", value: pendingOrders, color: "#d97706" },
        { name: "Completed", value: completedOrders, color: "#15803d" },
        { name: "Cancelled", value: cancelledOrders, color: "#dc2626" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Welcome back, {user?.name?.split(" ")[0] || "Shopper"}
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Track your active grocery deliveries and review recent orders at a glance.
                    </p>
                </div>
                <Link href="/shop" className="gb-btn-primary text-sm">
                    <ShoppingBag className="h-4 w-4" />
                    Shop Groceries
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    label="Total Orders"
                    value={totalOrders}
                    helper="All grocery orders placed"
                    icon={Package}
                    tone="blue"
                />
                <StatCard
                    label="Pending Orders"
                    value={pendingOrders}
                    helper="In progress or on the way"
                    icon={Clock}
                    tone="amber"
                />
                <StatCard
                    label="Completed Orders"
                    value={completedOrders}
                    helper="Delivered successfully"
                    icon={CheckCircle2}
                    tone="green"
                />
                <StatCard
                    label="Cancelled Orders"
                    value={cancelledOrders}
                    helper="Cancelled before dispatch"
                    icon={XCircle}
                    tone="red"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-5">
                    <StatusPieChart
                        data={pieData}
                        title="Order Status Breakdown"
                        subtitle="Live totals aggregated from your order history"
                    />
                </div>

                <div className="xl:col-span-7 rounded-2xl border border-[#dcece0] bg-white p-5 sm:p-6 shadow-xs flex flex-col">
                    <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                            <h2 className="text-base font-extrabold text-[#111827]">Recent Orders</h2>
                            <p className="text-xs text-[#4b5563] mt-0.5">
                                Summary of your latest 5 grocery orders
                            </p>
                        </div>
                        <Link
                            href="/dashboard/customer/orders"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#15803d] hover:underline"
                        >
                            View All
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <EmptyState
                            icon={Package}
                            title="No orders have been placed"
                            description="Browse fresh produce and daily staples to place your very first order."
                            actionLabel="Start Shopping"
                            actionHref="/shop"
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[540px]">
                                <thead>
                                    <tr className="border-b border-[#edf4ef] text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">
                                        <th className="py-2.5 pr-3">Order</th>
                                        <th className="py-2.5 px-3">Store</th>
                                        <th className="py-2.5 px-3">Date</th>
                                        <th className="py-2.5 px-3">Amount</th>
                                        <th className="py-2.5 px-3">Payment</th>
                                        <th className="py-2.5 pl-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#edf4ef] text-sm">
                                    {recentOrders.map((order) => (
                                        <tr key={order._id} className="hover:bg-[#f8faf8]">
                                            <td className="py-3 pr-3 font-bold text-[#111827] whitespace-nowrap">
                                                {order.orderNumber}
                                            </td>
                                            <td className="py-3 px-3 text-[#374151]">
                                                {order.storeName || "GreenBasket Store"}
                                            </td>
                                            <td className="py-3 px-3 text-[#4b5563] whitespace-nowrap">
                                                {formatDate(order.createdAt)}
                                            </td>
                                            <td className="py-3 px-3 font-bold text-[#111827] whitespace-nowrap">
                                                {formatPrice(order.totalAmount)}
                                            </td>
                                            <td className="py-3 px-3">
                                                <StatusBadge status={order.paymentStatus} type="payment" />
                                            </td>
                                            <td className="py-3 pl-3">
                                                <StatusBadge status={order.orderStatus} type="order" />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
