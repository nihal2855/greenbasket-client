"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
    AlertCircle,
    Loader2,
    Package,
    RefreshCw,
    Store,
    XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/dashboard/StatusBadge";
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

export default function MyOrdersClient() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [confirmCancelId, setConfirmCancelId] = useState("");
    const [cancellingId, setCancellingId] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadOrders() {
            setLoading(true);
            setErrorMsg("");
            try {
                const data = await apiFetch("/api/orders/my");
                if (!active) return;
                setOrders(Array.isArray(data?.orders) ? data.orders : []);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to fetch your order history.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadOrders();
        return () => {
            active = false;
        };
    }, [reloadTick]);

    async function handleCancelOrder(orderId) {
        setCancellingId(orderId);
        try {
            const data = await apiFetch(`/api/orders/${orderId}/cancel`, {
                method: "PATCH",
            });
            setOrders((prev) =>
                prev.map((order) =>
                    order._id === orderId ? { ...order, ...data.order, store: order.store } : order
                )
            );
            setConfirmCancelId("");
            toast.success(data?.message || "Order cancelled successfully");
        } catch (err) {
            toast.error(err.message || "Could not cancel this order");
        } finally {
            setCancellingId("");
        }
    }

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-44 rounded-lg bg-emerald-100" />
                <div className="space-y-3">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="h-28 rounded-2xl bg-white border border-[#dcece0]" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        My Orders
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        View order history, check payment status, and cancel pending orders.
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

            {errorMsg ? (
                <EmptyState
                    icon={AlertCircle}
                    title="Could not load orders"
                    description={errorMsg}
                    actionLabel="Retry"
                    onAction={() => setReloadTick((prev) => prev + 1)}
                />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No orders have been placed"
                    description="Your completed and active grocery orders will appear here."
                    actionLabel="Shop Now"
                    actionHref="/shop"
                />
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const canCancel = ["Pending", "Confirmed"].includes(order.orderStatus);
                        const isConfirming = confirmCancelId === order._id;
                        const isCancelling = cancellingId === order._id;

                        return (
                            <article
                                key={order._id}
                                className="rounded-2xl border border-[#dcece0] bg-white p-5 shadow-xs space-y-4"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#edf4ef]">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-extrabold text-[#111827]">
                                                {order.orderNumber}
                                            </h2>
                                            <StatusBadge status={order.orderStatus} type="order" />
                                            <StatusBadge status={order.paymentStatus} type="payment" />
                                        </div>
                                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4b5563]">
                                            <span className="inline-flex items-center gap-1 font-semibold text-[#15803d]">
                                                <Store className="h-3.5 w-3.5" />
                                                {order.store?.name || "GreenBasket Store"}
                                            </span>
                                            <span>Ordered: {formatDate(order.createdAt)}</span>
                                            <span>Method: {order.paymentMethod}</span>
                                        </p>
                                    </div>

                                    <div className="text-left sm:text-right">
                                        <p className="text-xs font-semibold text-[#6b7280]">Total Amount</p>
                                        <p className="text-xl font-extrabold text-[#111827]">
                                            {formatPrice(order.totalAmount)}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                    {(order.items || []).map((item, idx) => (
                                        <div
                                            key={`${order._id}-${idx}`}
                                            className="flex items-center gap-3 rounded-xl bg-[#f8faf8] border border-[#edf4ef] p-2.5"
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-11 w-11 rounded-lg object-cover bg-white shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-[#111827] truncate">{item.name}</p>
                                                <p className="text-[11px] text-[#4b5563]">
                                                    {item.quantity} × {item.unit}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {canCancel && (
                                    <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                                        {isConfirming ? (
                                            <>
                                                <span className="text-xs font-semibold text-red-700 mr-1">
                                                    Cancel this order?
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={isCancelling}
                                                    onClick={() => handleCancelOrder(order._id)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 text-white px-3.5 py-2 text-xs font-bold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                                                >
                                                    {isCancelling ? (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    ) : (
                                                        <XCircle className="h-3.5 w-3.5" />
                                                    )}
                                                    Confirm Cancel
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={isCancelling}
                                                    onClick={() => setConfirmCancelId("")}
                                                    className="gb-btn-outline text-xs py-2 px-3 cursor-pointer"
                                                >
                                                    Keep Order
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmCancelId(order._id)}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 cursor-pointer"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                Cancel Order
                                            </button>
                                        )}
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
