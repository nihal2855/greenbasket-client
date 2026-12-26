"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    ImageIcon,
    Loader2,
    Lock,
    Mail,
    Store,
    User,
    UserCheck,
    XCircle,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import { getDashboardPath, useAuth } from "@/context/AuthContext";

function evaluatePassword(password) {
    return {
        hasUpper: /[A-Z]/.test(password),
        hasLower: /[a-z]/.test(password),
        hasLength: password.length >= 6,
    };
}

export default function RegisterClient() {
    const router = useRouter();
    const { register, googleLogin } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [photoURL, setPhotoURL] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Normal User");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [googleBusy, setGoogleBusy] = useState(false);
    const [previewBroken, setPreviewBroken] = useState(false);

    const checks = evaluatePassword(password);
    const passwordValid = checks.hasUpper && checks.hasLower && checks.hasLength;
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const hasGoogleConfig = Boolean(googleClientId && googleClientId !== "unconfigured");

    function validateForm() {
        const nextErrors = {};
        if (!name.trim()) nextErrors.name = "Full name is required.";
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (!passwordValid) {
            const missing = [];
            if (!checks.hasUpper) missing.push("one uppercase letter");
            if (!checks.hasLower) missing.push("one lowercase letter");
            if (!checks.hasLength) missing.push("at least 6 characters");
            nextErrors.password = `Password must contain ${missing.join(", ")}.`;
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                photoURL: photoURL.trim(),
                password,
                role,
            });
            toast.success("Account created successfully! Please log in.");
            router.push("/login");
        } catch (err) {
            toast.error(err.message || "Registration failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleGoogleSuccess(response) {
        if (!response?.credential) {
            toast.error("Google sign-up did not return a valid token");
            return;
        }

        setGoogleBusy(true);
        try {
            const mappedRole = role === "Store Manager" ? "manager" : "customer";
            const data = await googleLogin(response.credential, mappedRole);
            toast.success(`Welcome to GreenBasket, ${data.user.name}!`);
            router.replace(getDashboardPath(data.user.role));
        } catch (err) {
            toast.error(err.message || "Google registration failed");
        } finally {
            setGoogleBusy(false);
        }
    }

    const ruleClass = (met) =>
        `flex items-center gap-1.5 text-xs font-medium ${met ? "text-[#15803d]" : "text-[#6b7280]"
        }`;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="hidden lg:flex lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#f4fbf6] to-[#e2f5e7] border border-[#dcece0] p-10 flex-col justify-between"
                >
                    <div className="space-y-6">
                        <Logo size="lg" />
                        <h1 className="text-3xl font-extrabold leading-tight text-[#111827]">
                            Join GreenBasket as a shopper or local grocery store manager.
                        </h1>
                        <p className="text-sm text-[#4b5563] leading-relaxed">
                            Customers enjoy fast doorstep delivery, discount tracking, and an AI grocery assistant. Store Managers get their own store inventory, product tools, and order dashboard right after registration.
                        </p>
                    </div>

                    <div className="space-y-3 pt-8 border-t border-[#dcece0]">
                        <div className="rounded-2xl bg-white border border-[#dcece0] p-4 flex items-start gap-3">
                            <span className="h-9 w-9 rounded-xl bg-[#f4fbf6] text-[#15803d] flex items-center justify-center shrink-0">
                                <UserCheck className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#111827]">Normal User Account</p>
                                <p className="text-xs text-[#4b5563]">Browse stores, build your cart, checkout, and track orders.</p>
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white border border-[#dcece0] p-4 flex items-start gap-3">
                            <span className="h-9 w-9 rounded-xl bg-[#f4fbf6] text-[#15803d] flex items-center justify-center shrink-0">
                                <Store className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#111827]">Store Manager Account</p>
                                <p className="text-xs text-[#4b5563]">Get a dedicated store automatically to manage stock and orders.</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 }}
                    className="lg:col-span-7 flex items-center justify-center"
                >
                    <div className="w-full max-w-xl rounded-3xl border border-[#dcece0] bg-white p-6 sm:p-10 shadow-xs space-y-6">
                        <div className="space-y-2">
                            <div className="lg:hidden mb-3">
                                <Logo />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                                Create your account
                            </h2>
                            <p className="text-sm text-[#4b5563]">
                                Choose your account type and complete the form below to get started.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#111827]">Account Role</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {[
                                        { value: "Normal User", label: "Normal User", sub: "Shop & order groceries", icon: UserCheck },
                                        { value: "Store Manager", label: "Store Manager", sub: "Manage store & stock", icon: Store },
                                    ].map((option) => {
                                        const Icon = option.icon;
                                        const active = role === option.value;
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => setRole(option.value)}
                                                className={`rounded-2xl border p-3.5 text-left flex items-center gap-3 transition-all cursor-pointer ${active
                                                        ? "border-[#15803d] bg-[#f4fbf6] ring-1 ring-[#15803d]"
                                                        : "border-[#dcece0] bg-white hover:border-[#b7dec2]"
                                                    }`}
                                            >
                                                <span
                                                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${active ? "bg-[#15803d] text-white" : "bg-[#f4fbf6] text-[#15803d]"
                                                        }`}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <span className="min-w-0">
                                                    <span className="block text-sm font-bold text-[#111827]">{option.label}</span>
                                                    <span className="block text-xs text-[#4b5563] truncate">{option.sub}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="reg-name" className="text-sm font-semibold text-[#111827]">
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <User className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            id="reg-name"
                                            type="text"
                                            value={name}
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                                            }}
                                            placeholder="Your full name"
                                            className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:bg-white transition-colors ${errors.name ? "border-red-400" : "border-[#dcece0] focus:border-[#15803d]"
                                                }`}
                                        />
                                    </div>
                                    {errors.name && <p className="text-xs font-medium text-red-600">{errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="reg-email" className="text-sm font-semibold text-[#111827]">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            id="reg-email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                                            }}
                                            placeholder="you@example.com"
                                            className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:bg-white transition-colors ${errors.email ? "border-red-400" : "border-[#dcece0] focus:border-[#15803d]"
                                                }`}
                                        />
                                    </div>
                                    {errors.email && <p className="text-xs font-medium text-red-600">{errors.email}</p>}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="reg-photo" className="text-sm font-semibold text-[#111827]">
                                    Photo URL <span className="text-xs font-normal text-[#6b7280]">(optional)</span>
                                </label>
                                <div className="flex items-center gap-3">
                                    <div className="relative flex-1">
                                        <ImageIcon className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        <input
                                            id="reg-photo"
                                            type="url"
                                            value={photoURL}
                                            onChange={(e) => {
                                                setPhotoURL(e.target.value);
                                                setPreviewBroken(false);
                                            }}
                                            placeholder="https://example.com/avatar.jpg"
                                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                                        />
                                    </div>
                                    {photoURL.trim() && !previewBroken && (
                                        <img
                                            src={photoURL.trim()}
                                            alt="Avatar preview"
                                            onError={() => setPreviewBroken(true)}
                                            className="h-10 w-10 rounded-full object-cover border border-[#dcece0] shrink-0"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="reg-password" className="text-sm font-semibold text-[#111827]">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        id="reg-password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                                        }}
                                        placeholder="Create a strong password"
                                        className={`w-full rounded-xl border bg-[#f8faf8] pl-10 pr-11 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:bg-white transition-colors ${errors.password ? "border-red-400" : "border-[#dcece0] focus:border-[#15803d]"
                                            }`}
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

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">
                                    <span className={ruleClass(checks.hasUpper)}>
                                        {checks.hasUpper ? (
                                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                        ) : (
                                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                                        )}
                                        Uppercase letter
                                    </span>
                                    <span className={ruleClass(checks.hasLower)}>
                                        {checks.hasLower ? (
                                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                        ) : (
                                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                                        )}
                                        Lowercase letter
                                    </span>
                                    <span className={ruleClass(checks.hasLength)}>
                                        {checks.hasLength ? (
                                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                        ) : (
                                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                                        )}
                                        Min 6 characters
                                    </span>
                                </div>

                                {errors.password && (
                                    <p className="text-xs font-medium text-red-600">{errors.password}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || googleBusy}
                                className="gb-btn-primary w-full py-3 text-sm cursor-pointer"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Register</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="flex items-center gap-3">
                            <div className="h-px flex-1 bg-[#dcece0]" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
                                Or register with
                            </span>
                            <div className="h-px flex-1 bg-[#dcece0]" />
                        </div>

                        <div className="flex flex-col items-center">
                            {hasGoogleConfig ? (
                                <div className={googleBusy ? "pointer-events-none opacity-60" : ""}>
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => toast.error("Google sign-up was cancelled or failed")}
                                        theme="outline"
                                        size="large"
                                        text="signup_with"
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
                                    <span>Sign up with Google</span>
                                </button>
                            )}
                        </div>

                        <p className="text-center text-sm text-[#4b5563]">
                            Already have an account?{" "}
                            <Link href="/login" className="font-bold text-[#15803d] hover:underline">
                                Log in
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
