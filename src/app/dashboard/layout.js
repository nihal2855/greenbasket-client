import { Suspense } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

export default function DashboardLayout({ children }) {
    return (
        <Suspense
            fallback={
                <div className="p-6 lg:p-10">
                    <DashboardSkeleton />
                </div>
            }
        >
            <ProtectedRoute>
                <DashboardShell>{children}</DashboardShell>
            </ProtectedRoute>
        </Suspense>
    );
}
