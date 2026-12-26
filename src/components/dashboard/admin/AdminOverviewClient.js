"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    Banknote,
    CheckCircle2,
    ClipboardList,
    Clock,
    Package,
    Receipt,
    Store,
    UserCheck,
    Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import StatCard from "@/components/dashboard/StatCard";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { RevenueAreaChart, StatusBarChart } from "@/components/dashboard/DashboardCharts";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function AdminOverviewClient() {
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
                const data = await apiFetch("/api/analytics/admin");
                if (!active) return;
                setStats(data);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to load admin analytics.");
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
        return <DashboardSkeleton cards={8} />;
    }

    if (errorMsg) {
        return (
            <EmptyState
                icon={AlertCircle}
                title="Could not load admin overview"
                description={errorMsg}
                actionLabel="Retry"
                onAction={() => setReloadTick((prev) => prev + 1)}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Admin Overview
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Platform-wide marketplace statistics powered by live MongoDB aggregation pipelines.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Link href="/dashboard/admin/managers" className="gb-btn-outline text-sm">
                        <Users className="h-4 w-4" />
                        Store Managers
                    </Link>
                    <Link href="/dashboard/admin/transactions" className="gb-btn-primary text-sm">
                        <Receipt className="h-4 w-4" />
                        Transactions
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    label="Total Customers"
                    value={Number(stats?.totalCustomers || 0)}
                    helper="Registered shoppers"
                    icon={UserCheck}
                    tone="blue"
                />
                <StatCard
                    label="Total Store Managers"
                    value={Number(stats?.totalStoreManagers || 0)}
                    helper="Partner store operators"
                    icon={Users}
                    tone="slate"
                />
                <StatCard
                    label="Total Stores"
                    value={Number(stats?.totalStores || 0)}
                    helper="Onboarded grocery marts"
                    icon={Store}
                    tone="green"
                />
                <StatCard
                    label="Total Products"
                    value={Number(stats?.totalProducts || 0)}
                    helper="Active catalogue listings"
                    icon={Package}
                    tone="green"
                />
                <StatCard
                    label="Total Orders"
                    value={Number(stats?.totalOrders || 0)}
                    helper="All marketplace orders"
                    icon={ClipboardList}
                    tone="blue"
                />
                <StatCard
                    label="Pending Orders"
                    value={Number(stats?.pendingOrders || 0)}
                    helper="Awaiting store confirmation"
                    icon={Clock}
                    tone="amber"
                />
                <StatCard
                    label="Delivered Orders"
                    value={Number(stats?.deliveredOrders || 0)}
                    helper="Completed deliveries"
                    icon={CheckCircle2}
                    tone="green"
                />
                <StatCard
                    label="Total Revenue"
                    value={formatPrice(stats?.totalRevenue || 0)}
                    helper="Successful paid transactions"
                    icon={Banknote}
                    tone="green"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-7">
                    <RevenueAreaChart
                        data={stats?.monthlyRevenue || []}
                        title="Monthly Revenue Trend"
                        subtitle="Aggregated revenue from successful payments"
                    />
                </div>
                <div className="xl:col-span-5">
                    <StatusBarChart
                        data={stats?.ordersByStatus || []}
                        title="Platform Orders by Status"
                        subtitle="Distribution across every order lifecycle stage"
                    />
                </div>
            </div>
        </div>
    );
}
