import { Suspense } from "react";
import RegisterClient from "@/components/auth/RegisterClient";

export const metadata = {
    title: "Register | GreenBasket",
    description: "Create a Normal User or Store Manager account on GreenBasket.",
};

export default function RegisterPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-xl mx-auto px-4 py-16">
                    <div className="h-[580px] rounded-3xl bg-gray-100 animate-pulse" />
                </div>
            }
        >
            <RegisterClient />
        </Suspense>
    );
}
