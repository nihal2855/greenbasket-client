"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    AlertTriangle,
    Banknote,
    CheckCircle2,
    ClipboardList,
    Clock,
    Package,
    PackageCheck,
    PackageX,
    PlusCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import StatCard from "@/components/dashboard/StatCard";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { StatusBarChart, StatusPieChart } from "@/components/dashboard/DashboardCharts";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function ManagerOverviewClient() {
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
                const data = await apiFetch("/api/analytics/manager");
                if (!active) return;
                setStats(data);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to load store analytics.");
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
                title="Could not load store overview"
                description={errorMsg}
                actionLabel="Retry"
                onAction={() => setReloadTick((prev) => prev + 1)}
            />
        );
    }

    const storeName =
        user?.assignedStore && typeof user.assignedStore === "object"
            ? user.assignedStore.name
            : "Your Store";

    const totalProducts = Number(stats?.totalProducts || 0);
    const availableProducts = Number(stats?.availableProducts || 0);
    const lowStockProducts = Number(stats?.lowStockProducts || 0);
    const outOfStockProducts = Number(stats?.outOfStockProducts || 0);
    const totalOrders = Number(stats?.totalOrders || 0);
    const pendingOrders = Number(stats?.pendingOrders || 0);
    const completedOrders = Number(stats?.completedOrders || 0);
    const totalSales = Number(stats?.totalSales || 0);

    const healthyStock = Math.max(0, availableProducts - lowStockProducts);
    const inventoryPieData = [
        { name: "Healthy Stock", value: healthyStock, color: "#15803d" },
        { name: "Low Stock (1-10)", value: lowStockProducts, color: "#d97706" },
        { name: "Out of Stock", value: outOfStockProducts, color: "#dc2626" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Store Manager Overview
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Live inventory and order analytics for <strong className="text-[#15803d]">{storeName}</strong>.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Link href="/dashboard/manager/add-product" className="gb-btn-primary text-sm">
                        <PlusCircle className="h-4 w-4" />
                        Add Product
                    </Link>
                    <Link href="/dashboard/manager/orders" className="gb-btn-outline text-sm">
                        <ClipboardList className="h-4 w-4" />
                        Manage Orders
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    label="Total Products"
                    value={totalProducts}
                    helper="Active items in your store"
                    icon={Package}
                    tone="blue"
                />
                <StatCard
                    label="Available Products"
                    value={availableProducts}
                    helper="Items currently in stock"
                    icon={PackageCheck}
                    tone="green"
                />
                <StatCard
                    label="Low Stock Products"
                    value={lowStockProducts}
                    helper="10 units or fewer left"
                    icon={AlertTriangle}
                    tone="amber"
                />
                <StatCard
                    label="Out of Stock Products"
                    value={outOfStockProducts}
                    helper="Need restocking soon"
                    icon={PackageX}
                    tone="red"
                />
                <StatCard
                    label="Total Orders"
                    value={totalOrders}
                    helper="Orders routed to your store"
                    icon={ClipboardList}
                    tone="slate"
                />
                <StatCard
                    label="Pending Orders"
                    value={pendingOrders}
                    helper="Waiting for confirmation"
                    icon={Clock}
                    tone="amber"
                />
                <StatCard
                    label="Completed Orders"
                    value={completedOrders}
                    helper="Delivered to customers"
                    icon={CheckCircle2}
                    tone="green"
                />
                <StatCard
                    label="Total Sales"
                    value={formatPrice(totalSales)}
                    helper="Paid orders revenue"
                    icon={Banknote}
                    tone="green"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-7">
                    <StatusBarChart
                        data={stats?.ordersByStatus || []}
                        title="Store Orders by Status"
                        subtitle="Aggregated directly from your store's incoming orders"
                    />
                </div>
                <div className="xl:col-span-5">
                    <StatusPieChart
                        data={inventoryPieData}
                        title="Inventory Health"
                        subtitle="Healthy vs low-stock vs out-of-stock products"
                    />
                </div>
            </div>
        </div>
    );
}
