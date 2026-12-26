import { Suspense } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProductDetailsClient from "@/components/shop/ProductDetailsClient";

export const metadata = {
    title: "Product Details | GreenBasket",
    description: "View full grocery product details, pricing, stock availability, and store information.",
};

export default function ProductDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="h-[460px] rounded-3xl bg-gray-100 animate-pulse" />
                </div>
            }
        >
            <ProtectedRoute>
                <ProductDetailsClient />
            </ProtectedRoute>
        </Suspense>
    );
}
