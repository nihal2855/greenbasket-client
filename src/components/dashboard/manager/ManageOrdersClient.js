"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, ClipboardList, Loader2, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";

const ORDER_STATUS_OPTIONS = [
    "Pending",
    "Confirmed",
    "Processing",
    "Ready for Delivery",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
];

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(value) {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function ManageOrdersClient() {
    const [orders, setOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [updatingId, setUpdatingId] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadOrders() {
            setLoading(true);
            setErrorMsg("");
            try {
                const data = await apiFetch("/api/orders/manager");
                if (!active) return;
                setOrders(Array.isArray(data?.orders) ? data.orders : []);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to fetch incoming store orders.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadOrders();
        return () => {
            active = false;
        };
    }, [reloadTick]);

    async function handleStatusChange(orderId, nextStatus) {
        setUpdatingId(orderId);
        try {
            const data = await apiFetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                body: { orderStatus: nextStatus },
            });
            setOrders((prev) =>
                prev.map((order) =>
                    order._id === orderId
                        ? {
                            ...order,
                            orderStatus: data.order.orderStatus,
                            paymentStatus: data.order.paymentStatus,
                        }
                        : order
                )
            );
            toast.success(`Order status updated to ${nextStatus}`);
        } catch (err) {
            toast.error(err.message || "Failed to update order status");
        } finally {
            setUpdatingId("");
        }
    }

    const visibleOrders =
        statusFilter === "All"
            ? orders
            : orders.filter((order) => order.orderStatus === statusFilter);

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-52 rounded-lg bg-emerald-100" />
                <div className="h-72 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Manage Orders
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Confirm incoming customer orders and advance delivery statuses for your store.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setReloadTick((prev) => prev + 1)}
                    className="gb-btn-outline text-sm cursor-pointer"
                >
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {["All", ...ORDER_STATUS_OPTIONS].map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${statusFilter === status
                                ? "bg-[#15803d] text-white border-[#15803d]"
                                : "bg-white text-[#374151] border-[#dcece0] hover:border-[#15803d] hover:text-[#15803d]"
                            }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {errorMsg ? (
                <EmptyState
                    icon={AlertCircle}
                    title="Could not load orders"
                    description={errorMsg}
                    actionLabel="Retry"
                    onAction={() => setReloadTick((prev) => prev + 1)}
                />
            ) : visibleOrders.length === 0 ? (
                <EmptyState
                    icon={ClipboardList}
                    title="No orders have been placed"
                    description={
                        statusFilter === "All"
                            ? "Incoming orders for your store will appear here as soon as customers check out."
                            : `There are currently no orders marked as ${statusFilter}.`
                    }
                    actionLabel={statusFilter !== "All" ? "Show All Orders" : undefined}
                    onAction={statusFilter !== "All" ? () => setStatusFilter("All") : undefined}
                />
            ) : (
                <div className="rounded-2xl border border-[#dcece0] bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[860px]">
                            <thead>
                                <tr className="border-b border-[#dcece0] bg-[#f4fbf6] text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                                    <th className="py-3.5 px-4">Order #</th>
                                    <th className="py-3.5 px-4">Customer</th>
                                    <th className="py-3.5 px-4">Date</th>
                                    <th className="py-3.5 px-4">Amount</th>
                                    <th className="py-3.5 px-4">Payment</th>
                                    <th className="py-3.5 px-4">Order Status</th>
                                    <th className="py-3.5 px-4 text-right">Update Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#edf4ef] text-sm">
                                {visibleOrders.map((order) => {
                                    const isBusy = updatingId === order._id;
                                    const isLocked = order.orderStatus === "Cancelled";
                                    const customerName =
                                        order.customer?.name || order.deliveryInfo?.customerName || "Customer";
                                    const contactInfo =
                                        order.deliveryInfo?.contactNumber || order.customer?.phone || "";

                                    return (
                                        <tr key={order._id} className="hover:bg-[#f8faf8]">
                                            <td className="py-3.5 px-4 font-bold text-[#111827] whitespace-nowrap">
                                                {order.orderNumber}
                                                <p className="text-[11px] font-medium text-[#6b7280]">
                                                    {(order.items || []).length} item(s) • {order.paymentMethod}
                                                </p>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <p className="font-semibold text-[#111827]">{customerName}</p>
                                                {contactInfo && (
                                                    <p className="text-xs text-[#4b5563]">{contactInfo}</p>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-[#4b5563] whitespace-nowrap">
                                                {formatDate(order.createdAt)}
                                            </td>
                                            <td className="py-3.5 px-4 font-extrabold text-[#111827] whitespace-nowrap">
                                                {formatPrice(order.totalAmount)}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <StatusBadge status={order.paymentStatus} type="payment" />
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <StatusBadge status={order.orderStatus} type="order" />
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
                                                <div className="inline-flex items-center gap-2 justify-end">
                                                    {isBusy && <Loader2 className="h-4 w-4 animate-spin text-[#15803d]" />}
                                                    <select
                                                        value={order.orderStatus}
                                                        disabled={isBusy || isLocked}
                                                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                        className="rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-1.5 text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#15803d] disabled:opacity-55 disabled:cursor-not-allowed"
                                                    >
                                                        {ORDER_STATUS_OPTIONS.map((status) => (
                                                            <option key={status} value={status}>
                                                                {status}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
