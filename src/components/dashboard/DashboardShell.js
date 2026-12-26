"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    ClipboardList,
    CreditCard,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    PlusCircle,
    Receipt,
    ShoppingBag,
    ShoppingCart,
    Store,
    User,
    Users,
    X,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const NAV_BY_ROLE = {
    admin: [
        { href: "/dashboard/admin", label: "Admin Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/admin/managers", label: "Manage Store Managers", icon: Users },
        { href: "/dashboard/admin/transactions", label: "Manage Transactions", icon: Receipt },
        { href: "/dashboard/admin/profile", label: "Admin Profile", icon: User },
    ],
    manager: [
        { href: "/dashboard/manager", label: "Manager Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/manager/store", label: "My Store", icon: Store },
        { href: "/dashboard/manager/add-product", label: "Add Products", icon: PlusCircle },
        { href: "/dashboard/manager/orders", label: "Manage Orders", icon: ClipboardList },
        { href: "/dashboard/manager/profile", label: "Manager Profile", icon: User },
    ],
    customer: [
        { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/dashboard/customer/cart", label: "My Cart", icon: ShoppingCart, badgeKey: "cart" },
        { href: "/dashboard/customer/checkout", label: "Checkout", icon: CreditCard },
        { href: "/dashboard/customer/orders", label: "My Orders", icon: Package },
        { href: "/dashboard/customer/profile", label: "Profile Management", icon: User },
    ],
};

function SidebarAvatar({ user }) {
    const [failed, setFailed] = useState(false);
    const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

    if (user?.photoURL && !failed) {
        return (
            <img
                src={user.photoURL}
                alt={user.name || "User"}
                onError={() => setFailed(true)}
                className="h-10 w-10 rounded-full object-cover border border-[#dcece0] shrink-0"
            />
        );
    }

    return (
        <span className="h-10 w-10 rounded-full bg-[#15803d] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
            {initial}
        </span>
    );
}

export default function DashboardShell({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        setDrawerOpen(false);
    }, [pathname]);

    const role = user?.role || "customer";
    const items = NAV_BY_ROLE[role] || NAV_BY_ROLE.customer;
    const roleTitle =
        role === "admin"
            ? "Admin Panel"
            : role === "manager"
                ? "Store Manager"
                : "Customer Portal";

    async function handleLogout() {
        await logout();
        toast.success("Logged out successfully");
        router.push("/");
    }

    const sidebarContent = (
        <div className="flex h-full flex-col bg-white border-r border-[#dcece0]">
            <div className="h-16 px-5 border-b border-[#dcece0] flex items-center justify-between shrink-0">
                <Logo />
                <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close sidebar"
                    className="lg:hidden h-8 w-8 rounded-lg border border-[#dcece0] flex items-center justify-center text-[#111827] cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            <div className="p-4 border-b border-[#edf4ef]">
                <div className="rounded-2xl bg-[#f4fbf6] border border-[#dcece0] p-3 flex items-center gap-3">
                    <SidebarAvatar user={user} />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#111827] truncate">{user?.name}</p>
                        <p className="text-xs text-[#4b5563] truncate">{user?.email}</p>
                        <span className="mt-1 inline-flex rounded-full bg-white border border-[#dcece0] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#15803d]">
                            {roleTitle}
                        </span>
                    </div>
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">
                    Dashboard
                </p>
                {items.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                        ? pathname === item.href
                        : pathname?.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${active
                                    ? "bg-[#15803d] text-white shadow-xs"
                                    : "text-[#374151] hover:bg-[#f4fbf6] hover:text-[#15803d]"
                                }`}
                        >
                            <span className="flex items-center gap-2.5 min-w-0">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span className="truncate">{item.label}</span>
                            </span>
                            {item.badgeKey === "cart" && cartCount > 0 && (
                                <span
                                    className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${active ? "bg-white text-[#15803d]" : "bg-[#15803d] text-white"
                                        }`}
                                >
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    );
                })}

                <div className="pt-5 mt-5 border-t border-[#edf4ef] space-y-1">
                    <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">
                        Marketplace
                    </p>
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#374151] hover:bg-[#f4fbf6] hover:text-[#15803d] transition-colors"
                    >
                        <Home className="h-4 w-4 shrink-0" />
                        <span>Back to Home</span>
                    </Link>
                    <Link
                        href="/shop"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#374151] hover:bg-[#f4fbf6] hover:text-[#15803d] transition-colors"
                    >
                        <ShoppingBag className="h-4 w-4 shrink-0" />
                        <span>Browse Shop</span>
                    </Link>
                </div>
            </nav>

            <div className="p-4 border-t border-[#dcece0] shrink-0">
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full flex bg-[#f8faf8]">
            <aside className="hidden lg:block lg:w-72 shrink-0 sticky top-0 h-screen">
                {sidebarContent}
            </aside>

            {drawerOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <button
                        type="button"
                        aria-label="Close overlay"
                        onClick={() => setDrawerOpen(false)}
                        className="fixed inset-0 bg-black/35 cursor-pointer"
                    />
                    <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col">
                <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#dcece0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(true)}
                            aria-label="Open menu"
                            className="lg:hidden h-10 w-10 rounded-xl border border-[#dcece0] flex items-center justify-center text-[#111827] cursor-pointer"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            <p className="text-sm font-extrabold text-[#111827] truncate">{roleTitle}</p>
                            <p className="text-xs text-[#6b7280] truncate hidden sm:block">
                                GreenBasket Smart Grocery Management
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {role === "customer" && (
                            <Link
                                href="/dashboard/customer/cart"
                                aria-label="My Cart"
                                className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-[#dcece0] bg-white px-3 text-sm font-semibold text-[#111827] hover:border-[#15803d] hover:text-[#15803d] transition-colors"
                            >
                                <ShoppingCart className="h-4 w-4" />
                                <span className="hidden sm:inline">Cart</span>
                                <span className="min-w-[20px] h-5 px-1 rounded-full bg-[#15803d] text-white text-[11px] font-bold flex items-center justify-center">
                                    {cartCount}
                                </span>
                            </Link>
                        )}
                        <Link
                            href="/shop"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#f4fbf6] border border-[#dcece0] px-3.5 py-2 text-xs font-bold text-[#15803d] hover:bg-[#e6f6ea] transition-colors"
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Shop
                        </Link>
                    </div>
                </header>

                <div className="flex-1 w-full p-4 sm:p-6 lg:p-8">{children}</div>
            </div>
        </div>
    );
}
