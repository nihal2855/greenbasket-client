import { Suspense } from "react";
import ShopClient from "@/components/shop/ShopClient";
import { ProductGridSkeleton } from "@/components/ui/ProductCardSkeleton";

export const metadata = {
    title: "Shop Groceries | GreenBasket",
    description: "Search, filter, sort, and browse fresh grocery items from verified local stores.",
};

export default function ShopPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                    <div className="h-36 rounded-3xl bg-emerald-50 animate-pulse" />
                    <ProductGridSkeleton count={8} />
                </div>
            }
        >
            <ShopClient />
        </Suspense>
    );
}
