import { ShoppingBasket } from "lucide-react";

export default function Loading() {
    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 bg-white px-4">
            <div className="h-14 w-14 rounded-2xl bg-[#15803d] text-white flex items-center justify-center shadow-lg animate-pulse">
                <ShoppingBasket className="h-7 w-7" />
            </div>
            <div className="text-center space-y-1">
                <p className="text-lg font-extrabold text-[#111827]">
                    Green<span className="text-[#15803d]">Basket</span>
                </p>
                <p className="text-sm text-[#4b5563]">Preparing fresh groceries for you...</p>
            </div>
        </div>
    );
}
