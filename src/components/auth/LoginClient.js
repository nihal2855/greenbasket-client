"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    ShieldCheck,
    ShoppingBasket,
    Truck,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import { getDashboardPath, useAuth } from "@/context/AuthContext";

function getSafeRedirect(raw) {
    if (!raw || typeof raw !== "string") return "";
    if (!raw.startsWith("/") || raw.startsWith("//")) return "";
    if (raw.startsWith("/login") || raw.startsWith("/register")) return "";
    return raw;
}

export default function LoginClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading: authLoading, login, googleLogin } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [googleBusy, setGoogleBusy] = useState(false);
    const handledSubmitRef = useRef(false);

    const safeRedirect = getSafeRedirect(searchParams.get("redirect"));
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const hasGoogleConfig = Boolean(googleClientId && googleClientId !== "unconfigured");

    useEffect(() => {
        if (authLoading || handledSubmitRef.current || !user) return;
        router.replace(safeRedirect || getDashboardPath(user.role));
    }, [user, authLoading, safeRedirect, router]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!email.trim() || !password) {
            toast.error("Please enter both email and password");
            return;
        }

        setSubmitting(true);
        handledSubmitRef.current = true;

        try {
            const data = await login(email.trim(), password);
            toast.success(`Welcome back, ${data.user.name}!`);
            router.replace(safeRedirect || getDashboardPath(data.user.role));
        } catch (err) {
            handledSubmitRef.current = false;
            toast.error(err.message || "Invalid email or password");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleGoogleSuccess(response) {
        if (!response?.credential) {
            toast.error("Google sign-in did not return a valid token");
            return;
        }

        setGoogleBusy(true);
        handledSubmitRef.current = true;

        try {
            const data = await googleLogin(response.credential, "customer");
            toast.success(`Signed in as ${data.user.name}`);
            router.replace(safeRedirect || getDashboardPath(data.user.role));
        } catch (err) {
            handledSubmitRef.current = false;
            toast.error(err.message || "Google sign-in failed");
        } finally {
            setGoogleBusy(false);
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="hidden lg:flex lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#15803d] to-[#14532d] text-white p-10 flex-col justify-between"
                >
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider">
                            <ShoppingBasket className="h-3.5 w-3.5" />
                            Welcome Back
                        </div>
                        <h1 className="text-3xl font-extrabold leading-tight">
                            Sign in to manage orders, track deliveries, and shop fresh groceries.
                        </h1>
                        <p className="text-sm text-emerald-100 leading-relaxed">
                            Access your personalized GreenBasket dashboard whether you are shopping for home, running a local store, or overseeing platform operations.
                        </p>
                    </div>

                    <div className="space-y-3 pt-8 border-t border-white/15">
                        <div className="flex items-center gap-3 text-sm text-emerald-50">
                            <span className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                <Truck className="h-4 w-4" />
                            </span>
                            <span>Live order tracking from confirmation to doorstep</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-emerald-50">
                            <span className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                <ShieldCheck className="h-4 w-4" />
                            </span>
                            <span>Protected JWT sessions with secure COD & SSLCommerz</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 }}
                    className="lg:col-span-7 flex items-center justify-center"
                >
                    <div className="w-full max-w-lg rounded-3xl border border-[#dcece0] bg-white p-6 sm:p-10 shadow-xs space-y-6">
                        <div className="space-y-2">
                            <div className="lg:hidden mb-3">
                                <Logo />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                                Log in to GreenBasket
                            </h2>
                            <p className="text-sm text-[#4b5563]">
                                {safeRedirect
                                    ? "Sign in to continue to your selected page."
                                    : "Enter your account credentials to continue."}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="login-email" className="text-sm font-semibold text-[#111827]">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="login-email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor="login-password" className="text-sm font-semibold text-[#111827]">
                                        Password
                                    </label>
                                    <Link
                                        href="/forgot-password"
                                        className="text-xs font-semibold text-[#15803d] hover:underline"
                                    >
                                        Forgot Password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-11 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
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
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || googleBusy}
                                className="gb-btn-primary w-full py-3 text-sm cursor-pointer"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Login</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="flex items-center gap-3">
                            <div className="h-px flex-1 bg-[#dcece0]" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
                                Or continue with
                            </span>
                            <div className="h-px flex-1 bg-[#dcece0]" />
                        </div>

                        <div className="flex flex-col items-center">
                            {hasGoogleConfig ? (
                                <div className={googleBusy ? "pointer-events-none opacity-60" : ""}>
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => toast.error("Google sign-in was cancelled or failed")}
                                        theme="outline"
                                        size="large"
                                        text="signin_with"
                                        shape="rectangular"
                                        width="320"
                                    />
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() =>
                                        toast.error("Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local to enable Google Sign-In")
                                    }
                                    className="gb-btn-outline w-full py-2.5 text-sm cursor-pointer"
                                >
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            fill="#4285F4"
                                            d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24Z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09Z"
                                        />
                                        <path
                                            fill="#EA4335"
                                            d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                                        />
                                    </svg>
                                    <span>Continue with Google</span>
                                </button>
                            )}
                        </div>

                        <p className="text-center text-sm text-[#4b5563]">
                            New to GreenBasket?{" "}
                            <Link
                                href={
                                    safeRedirect
                                        ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
                                        : "/register"
                                }
                                className="font-bold text-[#15803d] hover:underline"
                            >
                                Create an account
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
