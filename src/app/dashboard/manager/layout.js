import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function ManagerDashboardLayout({ children }) {
    return <ProtectedRoute allowedRoles={["manager"]}>{children}</ProtectedRoute>;
}
