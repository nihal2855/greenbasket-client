"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Banknote,
    CheckCircle2,
    CreditCard,
    Edit3,
    Loader2,
    MapPin,
    Phone,
    ShieldCheck,
    ShoppingCart,
    User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import EmptyState from "@/components/ui/EmptyState";

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function CheckoutClient() {
    const router = useRouter();
    const { user } = useAuth();
    const { items, summary, loading, fetchCart } = useCart();

    const [step, setStep] = useState(1);
    const [customerName, setCustomerName] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [redirecting, setRedirecting] = useState(false);

    useEffect(() => {
        if (!user) return;
        setCustomerName((prev) => prev || user.name || "");
        setContactNumber((prev) => prev || user.phone || "");
        setDeliveryAddress((prev) => prev || user.address || "");
    }, [user]);

    function validateDeliveryForm() {
        const errors = {};
        if (!customerName.trim()) {
            errors.customerName = "Customer name is required.";
        }
        if (!contactNumber.trim() || contactNumber.replace(/\D/g, "").length < 8) {
            errors.contactNumber = "Enter a valid contact number.";
        }
        if (!deliveryAddress.trim() || deliveryAddress.trim().length < 6) {
            errors.deliveryAddress = "Enter a complete delivery address.";
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    }

    function handleDeliverySubmit(event) {
        event.preventDefault();
        if (!validateDeliveryForm()) return;
        setStep(2);
        toast.success("Delivery address confirmed. Choose your payment method.");
    }

    async function handlePlaceOrder() {
        if (!validateDeliveryForm()) {
            setStep(1);
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/payment/checkout", {
                method: "POST",
                body: {
                    customerName: customerName.trim(),
                    contactNumber: contactNumber.trim(),
                    deliveryAddress: deliveryAddress.trim(),
                    paymentMethod,
                },
            });

            if (data?.mode === "SSLCommerz" && data?.gatewayUrl) {
                setRedirecting(true);
                window.location.href = data.gatewayUrl;
                return;
            }

            if (data?.mode === "COD" && data?.transactionId) {
                setRedirecting(true);
                await fetchCart();
                toast.success("Order placed successfully with Cash on Delivery!");
                router.replace(
                    `/payment/success?tran_id=${encodeURIComponent(data.transactionId)}&mode=COD`
                );
                return;
            }

            toast.error("Unexpected response during checkout. Please try again.");
        } catch (err) {
            toast.error(err.message || "Unable to complete checkout.");
        } finally {
            setSubmitting(false);
        }
    }

    if (loading && items.length === 0 && !redirecting) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-44 rounded-lg bg-emerald-100" />
                <div className="h-80 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
        );
    }

    if (redirecting) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 rounded-3xl border border-[#dcece0] bg-white p-10 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-[#15803d]" />
                <h2 className="text-xl font-extrabold text-[#111827]">
                    {paymentMethod === "SSLCommerz"
                        ? "Redirecting to SSLCommerz..."
                        : "Finalizing your order..."}
                </h2>
                <p className="text-sm text-[#4b5563]">
                    Please wait and do not close this window.
                </p>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                    Checkout
                </h1>
                <EmptyState
                    icon={ShoppingCart}
                    title="Your cart is empty"
                    description="Add groceries to your cart before proceeding to delivery and payment."
                    actionLabel="Browse Shop"
                    actionHref="/shop"
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Checkout
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Confirm your delivery details and complete payment securely.
                    </p>
                </div>
                <Link href="/dashboard/customer/cart" className="gb-btn-outline text-sm">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Cart
                </Link>
            </div>

            <div className="grid grid-cols-2 max-w-md gap-3">
                <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${step === 1
                            ? "border-[#15803d] bg-[#f4fbf6] text-[#15803d]"
                            : "border-[#dcece0] bg-white text-[#15803d]"
                        }`}
                >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>1. Delivery Address</span>
                </div>
                <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${step === 2
                            ? "border-[#15803d] bg-[#f4fbf6] text-[#15803d]"
                            : "border-[#dcece0] bg-white text-[#6b7280]"
                        }`}
                >
                    <CreditCard className="h-4 w-4 shrink-0" />
                    <span>2. Payment</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-5">
                    {step === 1 ? (
                        <form
                            onSubmit={handleDeliverySubmit}
                            noValidate
                            className="rounded-2xl border border-[#dcece0] bg-white p-6 sm:p-7 shadow-xs space-y-4"
                        >
                            <h2 className="text-lg font-extrabold text-[#111827]">
                                Delivery Address Form
                            </h2>

                            <div className="space-y-1.5">
                                <label htmlFor="chk-name" className="text-sm font-semibold text-[#111827]">
                                    Customer Name
                                </label>
                                <div className="relative">
                                    <User className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="chk-name"
                                        type="text"
                                        value={customerName}
                                        onChange={(e) => {
                                            setCustomerName(e.target.value);
                                            if (formErrors.customerName) {
                                                setFormErrors((prev) => ({ ...prev, customerName: "" }));
                                            }
                                        }}
                                        placeholder="Receiver's full name"
                                        className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:bg-white ${formErrors.customerName
                                                ? "border-red-400"
                                                : "border-[#dcece0] focus:border-[#15803d]"
                                            }`}
                                    />
                                </div>
                                {formErrors.customerName && (
                                    <p className="text-xs font-medium text-red-600">{formErrors.customerName}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="chk-phone" className="text-sm font-semibold text-[#111827]">
                                    Contact Number
                                </label>
                                <div className="relative">
                                    <Phone className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="chk-phone"
                                        type="tel"
                                        value={contactNumber}
                                        onChange={(e) => {
                                            setContactNumber(e.target.value);
                                            if (formErrors.contactNumber) {
                                                setFormErrors((prev) => ({ ...prev, contactNumber: "" }));
                                            }
                                        }}
                                        placeholder="+8801XXXXXXXXX"
                                        className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:bg-white ${formErrors.contactNumber
                                                ? "border-red-400"
                                                : "border-[#dcece0] focus:border-[#15803d]"
                                            }`}
                                    />
                                </div>
                                {formErrors.contactNumber && (
                                    <p className="text-xs font-medium text-red-600">{formErrors.contactNumber}</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="chk-address" className="text-sm font-semibold text-[#111827]">
                                    Delivery Address
                                </label>
                                <div className="relative">
                                    <MapPin className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-3.5" />
                                    <textarea
                                        id="chk-address"
                                        rows={3}
                                        value={deliveryAddress}
                                        onChange={(e) => {
                                            setDeliveryAddress(e.target.value);
                                            if (formErrors.deliveryAddress) {
                                                setFormErrors((prev) => ({ ...prev, deliveryAddress: "" }));
                                            }
                                        }}
                                        placeholder="House, road, apartment, area, city"
                                        className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:bg-white resize-none ${formErrors.deliveryAddress
                                                ? "border-red-400"
                                                : "border-[#dcece0] focus:border-[#15803d]"
                                            }`}
                                    />
                                </div>
                                {formErrors.deliveryAddress && (
                                    <p className="text-xs font-medium text-red-600">
                                        {formErrors.deliveryAddress}
                                    </p>
                                )}
                            </div>

                            <button type="submit" className="gb-btn-primary w-full py-3 text-sm cursor-pointer">
                                Save Delivery Address & Continue
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-5">
                            <div className="rounded-2xl border border-[#dcece0] bg-[#f4fbf6] p-5 flex items-start justify-between gap-4">
                                <div className="space-y-1 text-sm">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#15803d]">
                                        Delivering To
                                    </p>
                                    <p className="font-bold text-[#111827]">{customerName}</p>
                                    <p className="text-[#374151]">{contactNumber}</p>
                                    <p className="text-[#4b5563]">{deliveryAddress}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-[#dcece0] bg-white px-3 py-1.5 text-xs font-bold text-[#15803d] hover:border-[#15803d] shrink-0 cursor-pointer"
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    Edit
                                </button>
                            </div>

                            <div className="rounded-2xl border border-[#dcece0] bg-white p-6 shadow-xs space-y-4">
                                <h2 className="text-lg font-extrabold text-[#111827]">
                                    Select Payment Method
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("COD")}
                                        className={`rounded-2xl border p-4 text-left flex items-start gap-3 transition-all cursor-pointer ${paymentMethod === "COD"
                                                ? "border-[#15803d] bg-[#f4fbf6] ring-1 ring-[#15803d]"
                                                : "border-[#dcece0] bg-white hover:border-[#b7dec2]"
                                            }`}
                                    >
                                        <span
                                            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${paymentMethod === "COD"
                                                    ? "bg-[#15803d] text-white"
                                                    : "bg-[#f4fbf6] text-[#15803d]"
                                                }`}
                                        >
                                            <Banknote className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold text-[#111827]">Cash on Delivery</p>
                                            <p className="text-xs text-[#4b5563] mt-0.5">
                                                Pay in cash when your groceries arrive at your doorstep.
                                            </p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("SSLCommerz")}
                                        className={`rounded-2xl border p-4 text-left flex items-start gap-3 transition-all cursor-pointer ${paymentMethod === "SSLCommerz"
                                                ? "border-[#15803d] bg-[#f4fbf6] ring-1 ring-[#15803d]"
                                                : "border-[#dcece0] bg-white hover:border-[#b7dec2]"
                                            }`}
                                    >
                                        <span
                                            className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${paymentMethod === "SSLCommerz"
                                                    ? "bg-[#15803d] text-white"
                                                    : "bg-[#f4fbf6] text-[#15803d]"
                                                }`}
                                        >
                                            <CreditCard className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold text-[#111827]">SSLCommerz</p>
                                            <p className="text-xs text-[#4b5563] mt-0.5">
                                                Cards, mobile banking, and net banking verified securely.
                                            </p>
                                        </div>
                                    </button>
                                </div>

                                <div className="rounded-xl bg-[#f8faf8] border border-[#edf4ef] px-4 py-3 flex items-center gap-2.5 text-xs text-[#4b5563]">
                                    <ShieldCheck className="h-4 w-4 text-[#15803d] shrink-0" />
                                    <span>
                                        All totals, discounts, and transaction validations are verified on the GreenBasket server.
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={handlePlaceOrder}
                                    className="gb-btn-primary w-full py-3.5 text-sm cursor-pointer"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Processing...</span>
                                        </>
                                    ) : paymentMethod === "SSLCommerz" ? (
                                        <span>Pay {formatPrice(summary.totalAmount)} with SSLCommerz</span>
                                    ) : (
                                        <span>Place Order ({formatPrice(summary.totalAmount)} COD)</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <aside className="lg:col-span-5 rounded-2xl border border-[#dcece0] bg-white p-6 shadow-xs space-y-4 sticky top-20">
                    <h2 className="text-lg font-extrabold text-[#111827]">Order Summary</h2>

                    <div className="divide-y divide-[#edf4ef] max-h-72 overflow-y-auto pr-1">
                        {items.map((item) => (
                            <div key={item.productId} className="py-3 flex items-center gap-3">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-12 w-12 rounded-xl object-cover border border-[#edf4ef] bg-[#f4fbf6] shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-[#111827] truncate">{item.name}</p>
                                    <p className="text-xs text-[#4b5563]">
                                        {item.quantity} × {formatPrice(item.effectivePrice)} • {item.store?.name}
                                    </p>
                                </div>
                                <span className="text-sm font-bold text-[#111827] whitespace-nowrap">
                                    {formatPrice(item.lineTotal)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-[#edf4ef] pt-4 space-y-2 text-sm">
                        <div className="flex items-center justify-between text-[#4b5563]">
                            <span>Subtotal</span>
                            <span className="font-semibold text-[#111827]">{formatPrice(summary.subtotal)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[#15803d]">
                            <span>Discount</span>
                            <span className="font-bold">-{formatPrice(summary.discount)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[#4b5563]">
                            <span>Delivery Charge</span>
                            <span className="font-semibold text-[#111827]">
                                {formatPrice(summary.deliveryCharge)}
                            </span>
                        </div>
                        <div className="border-t border-[#edf4ef] pt-3 flex items-center justify-between">
                            <span className="text-base font-bold text-[#111827]">Final Payable</span>
                            <span className="text-2xl font-extrabold text-[#15803d]">
                                {formatPrice(summary.totalAmount)}
                            </span>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
