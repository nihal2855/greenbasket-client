"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    CheckCircle2,
    Loader2,
    MapPin,
    Minus,
    Package,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Store,
    Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function ProductDetailsClient() {
    const params = useParams();
    const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;
    const { addToCart } = useCart();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);
    const [addedNotice, setAddedNotice] = useState(false);

    useEffect(() => {
        if (!productId) return;
        let active = true;

        async function loadProduct() {
            setLoading(true);
            setErrorMsg("");
            setAddedNotice(false);
            setQuantity(1);
            setImgFailed(false);

            try {
                const data = await apiFetch(`/api/products/${productId}`);
                if (!active) return;
                setProduct(data?.product || null);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to load product details.");
                setProduct(null);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProduct();
        return () => {
            active = false;
        };
    }, [productId]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
                    <div className="lg:col-span-6 aspect-square rounded-3xl bg-emerald-50" />
                    <div className="lg:col-span-6 space-y-4 py-2">
                        <div className="h-5 w-28 rounded-full bg-gray-100" />
                        <div className="h-9 w-4/5 rounded-xl bg-gray-100" />
                        <div className="h-8 w-40 rounded-xl bg-emerald-100" />
                        <div className="h-24 w-full rounded-2xl bg-gray-100" />
                        <div className="h-12 w-full rounded-xl bg-gray-100" />
                    </div>
                </div>
            </div>
        );
    }

    if (errorMsg || !product) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16">
                <EmptyState
                    icon={Package}
                    title="Product not found"
                    description={errorMsg || "This grocery item may no longer be available."}
                    actionLabel="Back to Shop"
                    actionHref="/shop"
                />
            </div>
        );
    }

    const regularPrice = Number(product.price || 0);
    const discountedPrice = Number(product.discountedPrice || 0);
    const hasDiscount = discountedPrice > 0 && discountedPrice < regularPrice;
    const effectivePrice = hasDiscount ? discountedPrice : regularPrice;
    const discountPercent = hasDiscount
        ? Math.round(((regularPrice - discountedPrice) / regularPrice) * 100)
        : 0;
    const savings = hasDiscount ? regularPrice - discountedPrice : 0;
    const stock = Number(product.stock || 0);
    const isOutOfStock = stock <= 0;
    const isLowStock = stock > 0 && stock <= 10;

    async function handleAddToCart() {
        if (isOutOfStock || adding) return;
        setAdding(true);
        const result = await addToCart(product._id, quantity);
        setAdding(false);
        if (result?.ok) {
            setAddedNotice(true);
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <nav aria-label="Breadcrumb" className="text-xs sm:text-sm font-medium text-[#4b5563] flex flex-wrap items-center gap-2">
                    <Link href="/" className="hover:text-[#15803d]">
                        Home
                    </Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-[#15803d]">
                        Shop
                    </Link>
                    <span>/</span>
                    <Link
                        href={`/shop?category=${encodeURIComponent(product.category)}`}
                        className="hover:text-[#15803d]"
                    >
                        {product.category}
                    </Link>
                    <span>/</span>
                    <span className="text-[#111827] font-semibold truncate max-w-[200px]">
                        {product.name}
                    </span>
                </nav>

                <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803d] hover:underline">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Shop
                </Link>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            >
                <div className="lg:col-span-6">
                    <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-3xl border border-[#dcece0] bg-[#f4fbf6]">
                        {product.image && !imgFailed ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                onError={() => setImgFailed(true)}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="h-full w-full flex flex-col items-center justify-center gap-3 text-[#15803d]">
                                <Package className="h-14 w-14" />
                                <span className="text-sm font-semibold">Product image unavailable</span>
                            </div>
                        )}

                        {hasDiscount && (
                            <span className="absolute top-4 left-4 rounded-full bg-[#15803d] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm">
                                Save {discountPercent}%
                            </span>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-6 space-y-6">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#f4fbf6] border border-[#dcece0] px-3 py-1 text-xs font-bold text-[#15803d]">
                                {product.category}
                            </span>
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-[#374151]">
                                Unit: {product.unit}
                            </span>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-bold border ${isOutOfStock
                                        ? "bg-red-50 text-red-700 border-red-200"
                                        : isLowStock
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : "bg-emerald-50 text-[#15803d] border-[#dcece0]"
                                    }`}
                            >
                                {isOutOfStock
                                    ? "Out of Stock"
                                    : isLowStock
                                        ? `Low Stock (${stock} left)`
                                        : `In Stock (${stock} available)`}
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                            {product.name}
                        </h1>

                        <div className="flex flex-wrap items-baseline gap-3 pt-1">
                            <span className="text-3xl font-extrabold text-[#15803d]">
                                {formatPrice(effectivePrice)}
                            </span>
                            {hasDiscount && (
                                <>
                                    <span className="text-lg font-medium text-[#6b7280] line-through">
                                        {formatPrice(regularPrice)}
                                    </span>
                                    <span className="rounded-full bg-[#f4fbf6] border border-[#dcece0] px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                                        You save {formatPrice(savings)}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#dcece0] bg-white p-5 space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
                            Product Description
                        </h2>
                        <p className="text-sm sm:text-base leading-relaxed text-[#374151]">
                            {product.description}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#dcece0] bg-[#f4fbf6] p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-[#4b5563] mb-1.5">
                                    Quantity
                                </p>
                                <div className="inline-flex items-center rounded-xl border border-[#dcece0] bg-white overflow-hidden">
                                    <button
                                        type="button"
                                        disabled={isOutOfStock || quantity <= 1}
                                        onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                                        aria-label="Decrease quantity"
                                        className="h-10 w-10 flex items-center justify-center text-[#111827] hover:bg-[#f4fbf6] disabled:opacity-40 cursor-pointer"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </button>
                                    <span className="min-w-[44px] text-center text-sm font-bold text-[#111827]">
                                        {isOutOfStock ? 0 : quantity}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={isOutOfStock || quantity >= stock}
                                        onClick={() => setQuantity((prev) => Math.min(stock, prev + 1))}
                                        aria-label="Increase quantity"
                                        className="h-10 w-10 flex items-center justify-center text-[#111827] hover:bg-[#f4fbf6] disabled:opacity-40 cursor-pointer"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#4b5563] mb-1">
                                    Line Total
                                </p>
                                <p className="text-2xl font-extrabold text-[#111827]">
                                    {formatPrice(effectivePrice * (isOutOfStock ? 0 : quantity))}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                disabled={isOutOfStock || adding}
                                onClick={handleAddToCart}
                                className="gb-btn-primary flex-1 py-3 text-sm cursor-pointer"
                            >
                                {adding ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Adding to Cart...</span>
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart className="h-4 w-4" />
                                        <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
                                    </>
                                )}
                            </button>

                            {addedNotice && (
                                <Link href="/dashboard/customer/cart" className="gb-btn-outline py-3 px-5 text-sm">
                                    <CheckCircle2 className="h-4 w-4 text-[#15803d]" />
                                    <span>View My Cart</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    {product.store && (
                        <div className="rounded-2xl border border-[#dcece0] bg-white p-5 flex items-start gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-[#15803d] text-white overflow-hidden flex items-center justify-center shrink-0">
                                {product.store.logo ? (
                                    <img
                                        src={product.store.logo}
                                        alt={product.store.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Store className="h-6 w-6" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#15803d]">
                                    Sold & Fulfilled By
                                </p>
                                <h3 className="text-base font-bold text-[#111827]">{product.store.name}</h3>
                                {product.store.description && (
                                    <p className="text-xs sm:text-sm text-[#4b5563] line-clamp-2">
                                        {product.store.description}
                                    </p>
                                )}
                                {product.store.address && (
                                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b5563] pt-0.5">
                                        <MapPin className="h-3.5 w-3.5 text-[#15803d] shrink-0" />
                                        <span>{product.store.address}</span>
                                    </p>
                                )}
                                <div className="pt-2">
                                    <Link
                                        href={`/shop?store=${product.store._id}`}
                                        className="text-xs font-bold text-[#15803d] hover:underline"
                                    >
                                        Browse more from this store
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium text-[#4b5563]">
                        <div className="rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-3 flex items-center gap-2.5">
                            <Truck className="h-4 w-4 text-[#15803d] shrink-0" />
                            <span>Fast delivery with live status updates</span>
                        </div>
                        <div className="rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-3 flex items-center gap-2.5">
                            <ShieldCheck className="h-4 w-4 text-[#15803d] shrink-0" />
                            <span>Verified pricing with COD & SSLCommerz</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
