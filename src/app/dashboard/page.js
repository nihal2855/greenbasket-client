"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

export default function DashboardIndexPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading || !user) return;
        router.replace(getDashboardPath(user.role));
    }, [user, loading, router]);

    return <DashboardSkeleton />;
}
