"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GroceryAssistant from "@/components/ai/GroceryAssistant";

export default function SiteChrome({ children }) {
    const pathname = usePathname();
    const isDashboard = pathname?.startsWith("/dashboard");

    if (isDashboard) {
        return (
            <main className="min-h-screen bg-[#f8faf8]">
                {children}
                <GroceryAssistant />
            </main>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <GroceryAssistant />
        </div>
    );
}
