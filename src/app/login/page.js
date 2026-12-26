import { Suspense } from "react";
import LoginClient from "@/components/auth/LoginClient";

export const metadata = {
    title: "Login | GreenBasket",
    description: "Sign in to your GreenBasket account to order fresh groceries or manage your store.",
};

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-lg mx-auto px-4 py-16">
                    <div className="h-[460px] rounded-3xl bg-gray-100 animate-pulse" />
                </div>
            }
        >
            <LoginClient />
        </Suspense>
    );
}
