"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Loader2,
    Package,
    ShoppingCart,
    XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import StatusBadge from "@/components/dashboard/StatusBadge";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDateTime(value) {
    if (!value) return "-";
    return new Date(value).toLocaleString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

const VARIANT_CONFIG = {
    success: {
        icon: CheckCircle2,
        iconWrap: "bg-emerald-100 text-[#15803d]",
        cardBorder: "border-[#dcece0]",
        title: "Order Placed Successfully",
        subtitle:
            "Thank you for shopping with GreenBasket. Your store manager has received your order.",
    },
    fail: {
        icon: XCircle,
        iconWrap: "bg-red-100 text-red-600",
        cardBorder: "border-red-200",
        title: "Payment Failed",
        subtitle:
            "Your payment could not be verified. No funds were captured by GreenBasket and you can retry checkout.",
    },
    cancel: {
        icon: AlertTriangle,
        iconWrap: "bg-amber-100 text-amber-700",
        cardBorder: "border-amber-200",
        title: "Payment Cancelled",
        subtitle:
            "You cancelled the payment session. Your cart items are still available if you want to check out again.",
    },
};

export default function PaymentResultClient({ variant = "success" }) {
    const searchParams = useSearchParams();
    const { user, loading: authLoading } = useAuth();
    const { fetchCart } = useCart();

    const tranId = searchParams.get("tran_id") || "";
    const mode = searchParams.get("mode") || "";
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);

    const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.success;
    const Icon = config.icon;

    useEffect(() => {
        if (variant === "success" && user) {
            fetchCart();
        }
    }, [variant, user, fetchCart]);

    useEffect(() => {
        if (!tranId || authLoading || !user) return;
        let active = true;

        async function loadStatus() {
            setLoading(true);
            try {
                const data = await apiFetch(`/api/payment/status/${encodeURIComponent(tranId)}`);
                if (!active) return;
                setDetails(data);
            } catch {
                if (!active) return;
                setDetails(null);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadStatus();
        return () => {
            active = false;
        };
    }, [tranId, authLoading, user]);

    const tx = details?.transaction;
    const orders = Array.isArray(details?.orders) ? details.orders : [];

    return (
        <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
            <div className={`rounded-3xl border ${config.cardBorder} bg-white p-7 sm:p-10 shadow-xs space-y-6 text-center`}>
                <div className={`mx-auto h-16 w-16 rounded-2xl flex items-center justify-center ${config.iconWrap}`}>
                    <Icon className="h-9 w-9" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
                        {variant === "success" && mode === "COD"
                            ? "Cash on Delivery Order Confirmed"
                            : config.title}
                    </h1>
                    <p className="text-sm text-[#4b5563] leading-relaxed max-w-lg mx-auto">
                        {config.subtitle}
                    </p>
                </div>

                {tranId && (
                    <div className="rounded-2xl border border-[#dcece0] bg-[#f8faf8] p-4 sm:p-5 text-left space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <span className="font-semibold text-[#4b5563]">Transaction ID</span>
                            <span className="font-mono text-xs sm:text-sm font-bold text-[#111827] break-all">
                                {tranId}
                            </span>
                        </div>

                        {loading ? (
                            <div className="flex items-center gap-2 text-xs text-[#4b5563]">
                                <Loader2 className="h-4 w-4 animate-spin text-[#15803d]" />
                                Loading transaction summary...
                            </div>
                        ) : tx ? (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                    <span className="font-semibold text-[#4b5563]">Payment Status</span>
                                    <StatusBadge status={tx.status} type="payment" />
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                    <span className="font-semibold text-[#4b5563]">Payment Method</span>
                                    <span className="font-bold text-[#111827]">{tx.method}</span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                    <span className="font-semibold text-[#4b5563]">Total Amount</span>
                                    <span className="font-extrabold text-[#15803d]">
                                        {formatPrice(tx.amount)}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                    <span className="font-semibold text-[#4b5563]">Timestamp</span>
                                    <span className="font-medium text-[#111827]">
                                        {formatDateTime(tx.paidAt || tx.createdAt)}
                                    </span>
                                </div>

                                {orders.length > 0 && (
                                    <div className="pt-3 border-t border-[#dcece0] space-y-2">
                                        <p className="text-xs font-bold uppercase tracking-wider text-[#6b7280]">
                                            Orders Created
                                        </p>
                                        {orders.map((order) => (
                                            <div
                                                key={order._id}
                                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#edf4ef] px-3 py-2 text-xs"
                                            >
                                                <span className="font-bold text-[#111827]">
                                                    {order.orderNumber} ({order.store?.name || "Store"})
                                                </span>
                                                <span className="font-semibold text-[#15803d]">
                                                    {formatPrice(order.totalAmount)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : null}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    {variant === "success" ? (
                        <>
                            <Link href="/dashboard/customer/orders" className="gb-btn-primary w-full sm:w-auto text-sm">
                                <Package className="h-4 w-4" />
                                <span>View My Orders</span>
                            </Link>
                            <Link href="/shop" className="gb-btn-outline w-full sm:w-auto text-sm">
                                <span>Continue Shopping</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href="/dashboard/customer/cart" className="gb-btn-primary w-full sm:w-auto text-sm">
                                <ShoppingCart className="h-4 w-4" />
                                <span>Return to Cart</span>
                            </Link>
                            <Link href="/" className="gb-btn-outline w-full sm:w-auto text-sm">
                                Back to Home
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
