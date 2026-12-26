import { Suspense } from "react";
import ForgotPasswordClient from "@/components/auth/ForgotPasswordClient";

export const metadata = {
    title: "Forgot Password | GreenBasket",
    description: "Reset your GreenBasket account password securely.",
};

export default function ForgotPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-md mx-auto px-4 py-16">
                    <div className="h-80 rounded-3xl bg-gray-100 animate-pulse" />
                </div>
            }
        >
            <ForgotPasswordClient />
        </Suspense>
    );
}
