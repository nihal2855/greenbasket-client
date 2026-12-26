"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDashboardPath, useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({ allowedRoles = [], children }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const rolesKey = Array.isArray(allowedRoles) ? allowedRoles.join(",") : "";

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
            return;
        }
        const allowed = rolesKey ? rolesKey.split(",") : [];
        if (allowed.length > 0 && !allowed.includes(user.role)) {
            router.replace(getDashboardPath(user.role));
        }
    }, [user, loading, rolesKey, pathname, router]);

    if (loading || !user) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-6">
                <div className="w-full max-w-5xl space-y-4 animate-pulse">
                    <div className="h-8 w-52 rounded-lg bg-emerald-100" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="h-28 rounded-2xl bg-gray-100" />
                        ))}
                    </div>
                    <div className="h-64 rounded-2xl bg-gray-100" />
                </div>
            </div>
        );
    }

    const allowed = rolesKey ? rolesKey.split(",") : [];
    if (allowed.length > 0 && !allowed.includes(user.role)) {
        return null;
    }

    return children;
}
