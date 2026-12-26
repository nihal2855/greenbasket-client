import { Suspense } from "react";
import PaymentResultClient from "@/components/payment/PaymentResultClient";

export const metadata = {
    title: "Payment Successful | GreenBasket",
};

export default function PaymentSuccessPage() {
    return (
        <Suspense
            fallback={
                <div className="max-w-2xl mx-auto px-4 py-16">
                    <div className="h-72 rounded-3xl bg-emerald-50 animate-pulse" />
                </div>
            }
        >
            <PaymentResultClient variant="success" />
        </Suspense>
    );
}
