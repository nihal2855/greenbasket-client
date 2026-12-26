"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Lock,
    Mail,
    XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token") || "";

    const [email, setEmail] = useState("");
    const [devResetUrl, setDevResetUrl] = useState("");
    const [requestSent, setRequestSent] = useState(false);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasLength = password.length >= 6;
    const passwordValid = hasUpper && hasLower && hasLength;

    async function handleRequestReset(event) {
        event.preventDefault();
        setFormError("");
        if (!email.trim()) {
            setFormError("Please enter your account email address.");
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/auth/forgot-password", {
                method: "POST",
                body: { email: email.trim() },
            });
            setRequestSent(true);
            if (data?.resetUrl) {
                setDevResetUrl(data.resetUrl);
            }
            toast.success(data?.message || "Password reset instructions sent.");
        } catch (err) {
            toast.error(err.message || "Unable to send reset link.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleConfirmReset(event) {
        event.preventDefault();
        setFormError("");

        if (!passwordValid) {
            setFormError("Password must include an uppercase letter, a lowercase letter, and 6+ characters.");
            return;
        }
        if (password !== confirmPassword) {
            setFormError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/auth/reset-password", {
                method: "POST",
                body: { token, password },
            });
            toast.success(data?.message || "Password reset successful!");
            router.replace("/login");
        } catch (err) {
            setFormError(err.message || "Reset link is invalid or expired.");
            toast.error(err.message || "Unable to reset password.");
        } finally {
            setSubmitting(false);
        }
    }

    const ruleClass = (met) =>
        `flex items-center gap-1.5 text-xs font-medium ${met ? "text-[#15803d]" : "text-[#6b7280]"
        }`;

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-14">
            <div className="w-full max-w-md rounded-3xl border border-[#dcece0] bg-white p-6 sm:p-9 shadow-xs space-y-6">
                <div className="space-y-2 text-center">
                    <div className="mx-auto h-12 w-12 rounded-2xl bg-[#f4fbf6] border border-[#dcece0] text-[#15803d] flex items-center justify-center">
                        <KeyRound className="h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-[#111827]">
                        {token ? "Set a new password" : "Reset your password"}
                    </h1>
                    <p className="text-sm text-[#4b5563]">
                        {token
                            ? "Choose a strong new password for your GreenBasket account."
                            : "Enter your email address and we will send you a password reset link."}
                    </p>
                </div>

                {!token ? (
                    requestSent ? (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-[#dcece0] bg-[#f4fbf6] p-4 text-sm text-[#166534] space-y-1">
                                <p className="font-bold flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                    Reset request submitted
                                </p>
                                <p className="text-xs leading-relaxed text-[#4b5563]">
                                    If an account exists for <strong className="text-[#111827]">{email}</strong>, a reset link has been sent (valid for 15 minutes).
                                </p>
                            </div>
                            {devResetUrl && (
                                <a
                                    href={devResetUrl}
                                    className="gb-btn-primary w-full py-2.5 text-sm"
                                >
                                    Open Development Reset Link
                                </a>
                            )}
                            <Link href="/login" className="gb-btn-outline w-full py-2.5 text-sm">
                                <ArrowLeft className="h-4 w-4" />
                                Back to Login
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleRequestReset} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="reset-email" className="text-sm font-semibold text-[#111827]">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="reset-email"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                                    />
                                </div>
                            </div>

                            {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="gb-btn-primary w-full py-3 text-sm cursor-pointer"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Sending Link...</span>
                                    </>
                                ) : (
                                    <span>Send Reset Link</span>
                                )}
                            </button>

                            <Link
                                href="/login"
                                className="flex items-center justify-center gap-1.5 text-sm font-semibold text-[#4b5563] hover:text-[#15803d]"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back to Login
                            </Link>
                        </form>
                    )
                ) : (
                    <form onSubmit={handleConfirmReset} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="new-password" className="text-sm font-semibold text-[#111827]">
                                New Password
                            </label>
                            <div className="relative">
                                <Lock className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="new-password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a new password"
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-11 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#111827] cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                                <span className={ruleClass(hasUpper)}>
                                    {hasUpper ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                                    Uppercase
                                </span>
                                <span className={ruleClass(hasLower)}>
                                    {hasLower ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                                    Lowercase
                                </span>
                                <span className={ruleClass(hasLength)}>
                                    {hasLength ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                                    6+ chars
                                </span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="confirm-password" className="text-sm font-semibold text-[#111827]">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <Lock className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="confirm-password"
                                    type={showPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter your new password"
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                                />
                            </div>
                        </div>

                        {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="gb-btn-primary w-full py-3 text-sm cursor-pointer"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Updating Password...</span>
                                </>
                            ) : (
                                <span>Update Password</span>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
