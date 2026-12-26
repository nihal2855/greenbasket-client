import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function CustomerDashboardLayout({ children }) {
    return <ProtectedRoute allowedRoles={["customer"]}>{children}</ProtectedRoute>;
}
