import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-white">
            <div className="max-w-md w-full text-center rounded-3xl border border-[#dcece0] bg-[#f4fbf6] p-8 sm:p-10 space-y-5">
                <p className="text-6xl font-extrabold text-[#15803d]">404</p>
                <h1 className="text-2xl font-extrabold text-[#111827]">Page not found</h1>
                <p className="text-sm text-[#4b5563] leading-relaxed">
                    The aisle you are looking for does not exist or may have been moved.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <Link href="/" className="gb-btn-primary w-full sm:w-auto text-sm">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                    </Link>
                    <Link href="/shop" className="gb-btn-outline w-full sm:w-auto text-sm">
                        <ShoppingBag className="h-4 w-4" />
                        Browse Shop
                    </Link>
                </div>
            </div>
        </div>
    );
}
