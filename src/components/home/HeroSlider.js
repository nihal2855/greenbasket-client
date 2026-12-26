"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Leaf,
    Percent,
    ShieldCheck,
    Sparkles,
    Truck,
} from "lucide-react";

const SLIDES = [
    {
        id: "fresh-produce",
        badge: "Farm-Fresh Marketplace",
        title: "Crisp Vegetables & Daily Groceries Delivered Fast",
        description:
            "Shop straight from verified local grocery stores. Compare fresh produce, dairy, and household essentials with reliable doorstep delivery.",
        ctaLabel: "Shop Now",
        ctaHref: "/shop",
        secondaryLabel: "View Special Offers",
        secondaryHref: "/shop?discountOnly=true",
        bgClass: "from-[#f4fbf6] via-white to-[#e6f6ea]",
        accentCard: "bg-[#15803d]",
        icon: Leaf,
        highlights: [
            { label: "Quality Check", value: "Daily Fresh Stock" },
            { label: "Avg Delivery", value: "Within 60 Mins" },
            { label: "Local Stores", value: "Verified Partners" },
        ],
    },
    {
        id: "special-savings",
        badge: "Weekly Mega Savings",
        title: "Stock Up Your Pantry & Save Up to 25% Every Week",
        description:
            "Grab discounted rice, lentils, cooking oils, beverages, and family packs from top neighborhood marts without overpaying.",
        ctaLabel: "Shop Now",
        ctaHref: "/shop?discountOnly=true",
        secondaryLabel: "Explore All Items",
        secondaryHref: "/shop",
        bgClass: "from-[#ecfdf5] via-white to-[#fef9c3]/45",
        accentCard: "bg-[#166534]",
        icon: Percent,
        highlights: [
            { label: "Active Deals", value: "Real-Time Discounts" },
            { label: "Transparent Price", value: "Zero Hidden Fees" },
            { label: "Easy Checkout", value: "COD & SSLCommerz" },
        ],
    },
    {
        id: "smart-ai",
        badge: "AI-Powered Shopping",
        title: "Plan Weekly Meals Smarter with Your Grocery Assistant",
        description:
            "Ask our built-in Gemini AI assistant for meal-based lists, unit conversions, and instant in-stock alternatives from our live catalogue.",
        ctaLabel: "Shop Now",
        ctaHref: "/shop",
        secondaryAction: "open-ai",
        secondaryLabel: "Ask AI Assistant",
        bgClass: "from-[#f0fdf4] via-white to-[#dcfce7]/70",
        accentCard: "bg-[#14532d]",
        icon: Sparkles,
        highlights: [
            { label: "Live Catalogue", value: "Smart Suggestions" },
            { label: "Out of Stock?", value: "Instant Alternatives" },
            { label: "Meal Prep", value: "Custom Lists" },
        ],
    },
];

export default function HeroSlider() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        if (paused) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % SLIDES.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [paused]);

    const current = SLIDES[activeIndex];
    const SlideIcon = current.icon;

    function goNext() {
        setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }

    function goPrev() {
        setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
    }

    function openAIWidget() {
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("gb:open-ai"));
        }
    }

    return (
        <section
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4"
        >
            <div className="relative overflow-hidden rounded-3xl border border-[#dcece0] shadow-xs">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={current.id}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.4 }}
                        className={`bg-gradient-to-br ${current.bgClass} p-6 sm:p-10 lg:p-14`}
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                            <div className="lg:col-span-7 space-y-5">
                                <span className="inline-flex items-center gap-2 rounded-full border border-[#dcece0] bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#15803d] shadow-xs">
                                    <SlideIcon className="h-3.5 w-3.5" />
                                    {current.badge}
                                </span>

                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight text-[#111827]">
                                    {current.title}
                                </h1>

                                <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[#4b5563] max-w-xl">
                                    {current.description}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <Link href={current.ctaHref} className="gb-btn-primary text-sm sm:text-base px-6 py-3">
                                        <span>{current.ctaLabel}</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>

                                    {current.secondaryAction === "open-ai" ? (
                                        <button
                                            type="button"
                                            onClick={openAIWidget}
                                            className="gb-btn-outline text-sm sm:text-base px-6 py-3 cursor-pointer"
                                        >
                                            <Sparkles className="h-4 w-4 text-[#15803d]" />
                                            <span>{current.secondaryLabel}</span>
                                        </button>
                                    ) : (
                                        <Link
                                            href={current.secondaryHref}
                                            className="gb-btn-outline text-sm sm:text-base px-6 py-3"
                                        >
                                            {current.secondaryLabel}
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                <div className={`${current.accentCard} rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-6`}>
                                    <div className="flex items-center justify-between">
                                        <div className="h-14 w-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                                            <SlideIcon className="h-7 w-7 text-white" />
                                        </div>
                                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                                            GreenBasket Promise
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {current.highlights.map((item) => (
                                            <div
                                                key={item.label}
                                                className="flex items-center justify-between gap-4 rounded-2xl bg-white/10 border border-white/15 px-4 py-3"
                                            >
                                                <span className="text-xs sm:text-sm text-emerald-100 font-medium">
                                                    {item.label}
                                                </span>
                                                <span className="text-xs sm:text-sm font-bold text-white text-right">
                                                    {item.value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between text-xs text-emerald-100 pt-1">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Truck className="h-4 w-4" />
                                            Doorstep Delivery
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <ShieldCheck className="h-4 w-4" />
                                            Secure Checkout
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center gap-2 z-10">
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous slide"
                        className="h-9 w-9 rounded-xl bg-white/90 border border-[#dcece0] text-[#111827] hover:bg-[#15803d] hover:text-white hover:border-[#15803d] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next slide"
                        className="h-9 w-9 rounded-xl bg-white/90 border border-[#dcece0] text-[#111827] hover:bg-[#15803d] hover:text-white hover:border-[#15803d] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                <div className="absolute bottom-5 left-6 flex items-center gap-2 z-10">
                    {SLIDES.map((slide, idx) => (
                        <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${idx === activeIndex
                                    ? "w-8 bg-[#15803d]"
                                    : "w-2.5 bg-[#b7dec2] hover:bg-[#15803d]/60"
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
