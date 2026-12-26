"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    ChevronDown,
    LayoutDashboard,
    LogOut,
    Menu,
    ShoppingCart,
    User,
    X,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

function AvatarBadge({ user }) {
    const [imgFailed, setImgFailed] = useState(false);
    const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

    if (user?.photoURL && !imgFailed) {
        return (
            <img
                src={user.photoURL}
                alt={user.name || "User"}
                onError={() => setImgFailed(true)}
                className="h-8 w-8 rounded-full object-cover border border-[#dcece0]"
            />
        );
    }

    return (
        <span className="h-8 w-8 rounded-full bg-[#15803d] text-white text-sm font-bold flex items-center justify-center">
            {initial}
        </span>
    );
}

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, loading, logout } = useAuth();
    const { cartCount } = useCart();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        setMobileOpen(false);
        setDropdownOpen(false);
    }, [pathname]);

    useEffect(() => {
        function handleOutsideClick(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const dashboardHref = user ? getDashboardPath(user.role) : "/dashboard/customer";
    const cartHref = user ? "/dashboard/customer/cart" : "/login?redirect=/dashboard/customer/cart";
    const showCart = !user || user.role === "customer";

    const roleLabel =
        user?.role === "admin"
            ? "Admin"
            : user?.role === "manager"
                ? "Store Manager"
                : "Customer";

    async function handleLogout() {
        await logout();
        toast.success("Logged out successfully");
        router.push("/");
    }

    const navLinkClass = (active) =>
        `px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${active
            ? "bg-[#f4fbf6] text-[#15803d]"
            : "text-[#374151] hover:text-[#15803d] hover:bg-[#f4fbf6]"
        }`;

    return (
        <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#dcece0]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                <Logo />

                <nav className="hidden md:flex items-center gap-1.5">
                    <Link href="/" className={navLinkClass(pathname === "/")}>
                        Home
                    </Link>
                    <Link href="/shop" className={navLinkClass(pathname?.startsWith("/shop") || pathname?.startsWith("/products"))}>
                        Shop
                    </Link>
                    {!loading && user && (
                        <Link href={dashboardHref} className={navLinkClass(pathname?.startsWith("/dashboard"))}>
                            Dashboard
                        </Link>
                    )}
                </nav>

                <div className="flex items-center gap-2.5">
                    {showCart && (
                        <Link
                            href={cartHref}
                            aria-label="Shopping Cart"
                            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dcece0] bg-white text-[#111827] hover:border-[#15803d] hover:text-[#15803d] transition-colors"
                        >
                            <ShoppingCart className="h-5 w-5" />
                            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#15803d] text-white text-[11px] font-bold flex items-center justify-center">
                                {cartCount}
                            </span>
                        </Link>
                    )}

                    {loading ? (
                        <div className="hidden md:block h-10 w-28 rounded-xl bg-gray-100 animate-pulse" />
                    ) : !user ? (
                        <div className="hidden md:flex items-center gap-2">
                            <Link href="/login" className="gb-btn-outline text-sm py-2 px-4">
                                Login
                            </Link>
                            <Link href="/register" className="gb-btn-primary text-sm py-2 px-4">
                                Register
                            </Link>
                        </div>
                    ) : (
                        <div className="relative hidden md:block" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setDropdownOpen((prev) => !prev)}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#dcece0] bg-white pl-1.5 pr-3 py-1.5 hover:border-[#15803d] transition-colors cursor-pointer"
                            >
                                <AvatarBadge user={user} />
                                <span className="text-sm font-semibold text-[#111827] max-w-[120px] truncate">
                                    {user.name}
                                </span>
                                <ChevronDown className={`h-4 w-4 text-[#4b5563] transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                            </button>

                            {dropdownOpen && (
                                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#dcece0] bg-white p-2 shadow-xl z-50">
                                    <div className="px-3 py-2.5 border-b border-[#edf4ef] mb-1.5">
                                        <p className="text-sm font-bold text-[#111827] truncate">{user.name}</p>
                                        <p className="text-xs text-[#4b5563] truncate">{user.email}</p>
                                        <span className="mt-1.5 inline-flex rounded-full bg-[#f4fbf6] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d] border border-[#dcece0]">
                                            {roleLabel}
                                        </span>
                                    </div>
                                    <Link
                                        href={dashboardHref}
                                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#f4fbf6] hover:text-[#15803d]"
                                    >
                                        <LayoutDashboard className="h-4 w-4" />
                                        Dashboard
                                    </Link>
                                    <Link
                                        href={`${dashboardHref}/profile`}
                                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#f4fbf6] hover:text-[#15803d]"
                                    >
                                        <User className="h-4 w-4" />
                                        Profile
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        aria-label="Toggle Menu"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dcece0] text-[#111827] cursor-pointer"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div className="md:hidden border-t border-[#dcece0] bg-white px-4 py-4 space-y-2">
                    <Link href="/" className={`block ${navLinkClass(pathname === "/")}`}>
                        Home
                    </Link>
                    <Link href="/shop" className={`block ${navLinkClass(pathname?.startsWith("/shop") || pathname?.startsWith("/products"))}`}>
                        Shop
                    </Link>
                    {!loading && user ? (
                        <>
                            <Link href={dashboardHref} className={`block ${navLinkClass(pathname?.startsWith("/dashboard"))}`}>
                                Dashboard
                            </Link>
                            <Link href={`${dashboardHref}/profile`} className={`block ${navLinkClass(false)}`}>
                                Profile
                            </Link>
                            <div className="pt-2 mt-2 border-t border-[#edf4ef] flex items-center justify-between px-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <AvatarBadge user={user} />
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-[#111827] truncate">{user.name}</p>
                                        <p className="text-xs text-[#15803d] font-medium">{roleLabel}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="pt-2 grid grid-cols-2 gap-2">
                            <Link href="/login" className="gb-btn-outline text-sm py-2">
                                Login
                            </Link>
                            <Link href="/register" className="gb-btn-primary text-sm py-2">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}
