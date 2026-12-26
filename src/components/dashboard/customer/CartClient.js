"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Loader2,
    Minus,
    Package,
    Plus,
    ShoppingCart,
    Store,
    Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function CartClient() {
    const { items, summary, loading, updateQuantity, removeFromCart } = useCart();
    const [busyProductId, setBusyProductId] = useState("");

    async function handleQuantityChange(productId, nextQty) {
        if (nextQty < 1 || busyProductId) return;
        setBusyProductId(productId);
        await updateQuantity(productId, nextQty);
        setBusyProductId("");
    }

    async function handleRemove(productId) {
        if (busyProductId) return;
        setBusyProductId(productId);
        await removeFromCart(productId);
        setBusyProductId("");
    }

    if (loading && items.length === 0) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-44 rounded-lg bg-emerald-100" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8 space-y-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="h-28 rounded-2xl bg-white border border-[#dcece0]" />
                        ))}
                    </div>
                    <div className="lg:col-span-4 h-72 rounded-2xl bg-white border border-[#dcece0]" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        My Cart
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Review items, adjust quantities, and proceed to delivery checkout.
                    </p>
                </div>
                <Link href="/shop" className="gb-btn-outline text-sm">
                    Continue Shopping
                </Link>
            </div>

            {items.length === 0 ? (
                <EmptyState
                    icon={ShoppingCart}
                    title="The shopping cart is empty"
                    description="Add fresh produce, dairy, pantry staples, or snacks to build your grocery basket."
                    actionLabel="Browse Shop"
                    actionHref="/shop"
                />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-8 space-y-3.5">
                        {items.map((item) => {
                            const isBusy = busyProductId === item.productId;
                            const hasDiscount =
                                Number(item.discountedPrice) > 0 &&
                                Number(item.discountedPrice) < Number(item.price);

                            return (
                                <article
                                    key={item.productId}
                                    className="rounded-2xl border border-[#dcece0] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xs"
                                >
                                    <Link
                                        href={`/products/${item.productId}`}
                                        className="h-24 w-24 rounded-xl overflow-hidden bg-[#f4fbf6] border border-[#edf4ef] shrink-0 flex items-center justify-center"
                                    >
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <Package className="h-7 w-7 text-[#15803d]" />
                                        )}
                                    </Link>

                                    <div className="flex-1 min-w-0 space-y-1">
                                        <Link
                                            href={`/products/${item.productId}`}
                                            className="text-base font-bold text-[#111827] hover:text-[#15803d] line-clamp-1"
                                        >
                                            {item.name}
                                        </Link>
                                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b5563]">
                                            <Store className="h-3.5 w-3.5 text-[#15803d] shrink-0" />
                                            <span>{item.store?.name || "GreenBasket Store"}</span>
                                            <span className="text-[#dcece0]">•</span>
                                            <span>{item.unit}</span>
                                        </p>
                                        <div className="flex items-baseline gap-2 pt-0.5">
                                            <span className="text-sm font-extrabold text-[#15803d]">
                                                {formatPrice(item.effectivePrice)}
                                            </span>
                                            {hasDiscount && (
                                                <span className="text-xs text-[#6b7280] line-through">
                                                    {formatPrice(item.price)}
                                                </span>
                                            )}
                                            <span className="text-xs text-[#6b7280]">
                                                ({item.stock} in stock)
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#edf4ef]">
                                        <div className="inline-flex items-center rounded-xl border border-[#dcece0] bg-[#f8faf8] overflow-hidden">
                                            <button
                                                type="button"
                                                disabled={isBusy || item.quantity <= 1}
                                                onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                                                aria-label={`Decrease quantity of ${item.name}`}
                                                className="h-9 w-9 flex items-center justify-center text-[#111827] hover:bg-white disabled:opacity-40 cursor-pointer"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="min-w-[36px] text-center text-sm font-bold text-[#111827]">
                                                {isBusy ? (
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin mx-auto text-[#15803d]" />
                                                ) : (
                                                    item.quantity
                                                )}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={isBusy || item.quantity >= item.stock}
                                                onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                                                aria-label={`Increase quantity of ${item.name}`}
                                                className="h-9 w-9 flex items-center justify-center text-[#111827] hover:bg-white disabled:opacity-40 cursor-pointer"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="text-base font-extrabold text-[#111827]">
                                                {formatPrice(item.lineTotal)}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleRemove(item.productId)}
                                                aria-label={`Remove ${item.name}`}
                                                className="h-8 w-8 rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <aside className="lg:col-span-4 rounded-2xl border border-[#dcece0] bg-white p-6 shadow-xs space-y-5 sticky top-20">
                        <h2 className="text-lg font-extrabold text-[#111827]">Cart Summary</h2>

                        <div className="space-y-2.5 text-sm">
                            <div className="flex items-center justify-between text-[#4b5563]">
                                <span>Total Quantity</span>
                                <span className="font-bold text-[#111827]">{summary.totalQuantity} items</span>
                            </div>
                            <div className="flex items-center justify-between text-[#4b5563]">
                                <span>Subtotal</span>
                                <span className="font-semibold text-[#111827]">{formatPrice(summary.subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#15803d]">
                                <span>Discount Savings</span>
                                <span className="font-bold">-{formatPrice(summary.discount)}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#4b5563]">
                                <span>Delivery Charge</span>
                                <span className="font-semibold text-[#111827]">
                                    {formatPrice(summary.deliveryCharge)}
                                </span>
                            </div>
                        </div>

                        <div className="border-t border-[#edf4ef] pt-4 flex items-center justify-between">
                            <span className="text-base font-bold text-[#111827]">Total Payable</span>
                            <span className="text-2xl font-extrabold text-[#15803d]">
                                {formatPrice(summary.totalAmount)}
                            </span>
                        </div>

                        <p className="text-xs text-[#6b7280]">
                            Delivery fee is calculated per store so each partner dispatches fresh items separately.
                        </p>

                        <Link
                            href="/dashboard/customer/checkout"
                            className="gb-btn-primary w-full py-3 text-sm"
                        >
                            <span>Proceed to Checkout</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </aside>
                </div>
            )}
        </div>
    );
}
