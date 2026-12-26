import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export default function Logo({ href = "/", size = "md" }) {
    const iconBox = size === "lg" ? "h-11 w-11 rounded-2xl" : "h-9 w-9 rounded-xl";
    const iconSize = size === "lg" ? "h-6 w-6" : "h-5 w-5";
    const textSize = size === "lg" ? "text-2xl" : "text-xl";

    return (
        <Link href={href} className="inline-flex items-center gap-2.5 shrink-0">
            <span className={`${iconBox} bg-[#15803d] text-white flex items-center justify-center shadow-sm`}>
                <ShoppingBasket className={iconSize} strokeWidth={2.2} />
            </span>
            <span className={`${textSize} font-extrabold tracking-tight text-[#111827] leading-none`}>
                Green<span className="text-[#15803d]">Basket</span>
            </span>
        </Link>
    );
}
