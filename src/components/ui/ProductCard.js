"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, Loader2, Package, ShoppingCart, Store } from "lucide-react";
import { useCart } from "@/context/CartContext";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function ProductCard({
    product,
    showAddToCart = true,
    showViewDetails = true,
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { addToCart } = useCart();

    const [adding, setAdding] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);

    const regularPrice = Number(product?.price || 0);
    const discountedPrice = Number(product?.discountedPrice || 0);
    const hasDiscount = discountedPrice > 0 && discountedPrice < regularPrice;
    const effectivePrice = hasDiscount ? discountedPrice : regularPrice;
    const discountPercent =
        Number(product?.discountPercent) > 0
            ? Number(product.discountPercent)
            : hasDiscount && regularPrice > 0
                ? Math.round(((regularPrice - discountedPrice) / regularPrice) * 100)
                : 0;

    const stock = Number(product?.stock || 0);
    const isOutOfStock = stock <= 0;
    const isLowStock = stock > 0 && stock <= 10;
    const storeName = product?.store?.name || "GreenBasket Store";
    const detailHref = `/products/${product?._id}`;

    async function handleAdd() {
        if (isOutOfStock || adding) return;
        setAdding(true);
        const result = await addToCart(product._id, 1);
        setAdding(false);
        if (result?.requiresAuth) {
            router.push(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
        }
    }

    return (
        <motion.article
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="group rounded-2xl border border-[#dcece0] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:shadow-emerald-900/5 hover:border-[#b7dec2] transition-all flex flex-col h-full"
        >
            <Link href={detailHref} className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f4fbf6]">
                {product?.image && !imgFailed ? (
                    <img
                        src={product.image}
                        alt={product?.name || "Grocery product"}
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-[#15803d]">
                        <Package className="h-10 w-10" />
                        <span className="text-xs font-semibold">Fresh Grocery</span>
                    </div>
                )}

                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {hasDiscount && (
                        <span className="rounded-full bg-[#15803d] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                            -{discountPercent}% OFF
                        </span>
                    )}
                </div>

                <span
                    className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold border shadow-xs ${isOutOfStock
                            ? "bg-red-50 text-red-700 border-red-200"
                            : isLowStock
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-white/95 text-[#15803d] border-[#dcece0]"
                        }`}
                >
                    {isOutOfStock ? "Out of Stock" : isLowStock ? `Low Stock (${stock})` : "In Stock"}
                </span>
            </Link>

            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="rounded-full bg-[#f4fbf6] border border-[#dcece0] px-2.5 py-0.5 font-semibold text-[#15803d] truncate">
                        {product?.category || "Grocery"}
                    </span>
                    <span className="font-semibold text-[#4b5563] shrink-0">
                        {product?.unit || "1 pc"}
                    </span>
                </div>

                <Link
                    href={detailHref}
                    className="text-base font-bold text-[#111827] hover:text-[#15803d] transition-colors line-clamp-2 min-h-[2.8rem]"
                >
                    {product?.name}
                </Link>

                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#4b5563] truncate">
                    <Store className="h-3.5 w-3.5 text-[#15803d] shrink-0" />
                    <span className="truncate">{storeName}</span>
                </p>

                <div className="mt-auto pt-4">
                    <div className="flex items-baseline gap-2 mb-3.5">
                        <span className="text-xl font-extrabold text-[#111827]">
                            {formatPrice(effectivePrice)}
                        </span>
                        {hasDiscount && (
                            <span className="text-sm font-medium text-[#6b7280] line-through">
                                {formatPrice(regularPrice)}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {showAddToCart && (
                            <button
                                type="button"
                                disabled={isOutOfStock || adding}
                                onClick={handleAdd}
                                className="gb-btn-primary flex-1 text-xs sm:text-sm py-2.5 px-3 cursor-pointer"
                            >
                                {adding ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <ShoppingCart className="h-4 w-4" />
                                )}
                                <span>{isOutOfStock ? "Unavailable" : adding ? "Adding..." : "Add to Cart"}</span>
                            </button>
                        )}

                        {showViewDetails && (
                            <Link
                                href={detailHref}
                                aria-label={`View details for ${product?.name}`}
                                className={`gb-btn-outline text-xs sm:text-sm py-2.5 ${showAddToCart ? "px-3 shrink-0" : "w-full px-4"
                                    }`}
                            >
                                <Eye className="h-4 w-4" />
                                {!showAddToCart && <span>View Details</span>}
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </motion.article>
    );
}
