import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function AdminDashboardLayout({ children }) {
    return <ProtectedRoute allowedRoles={["admin"]}>{children}</ProtectedRoute>;
}
