"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Apple,
    ArrowRight,
    BadgeDollarSign,
    Beef,
    CheckCircle2,
    ClipboardList,
    Coffee,
    Cookie,
    Croissant,
    Leaf,
    MapPin,
    Milk,
    Package,
    ShieldCheck,
    ShoppingBasket,
    Sparkles,
    Store,
    Tag,
    Truck,
    Wheat,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import HeroSlider from "@/components/home/HeroSlider";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/ui/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/ProductCardSkeleton";
import EmptyState from "@/components/ui/EmptyState";

const BENEFITS = [
    {
        icon: Leaf,
        title: "Fresh and Quality Products",
        description:
            "Every vegetable, dairy item, and pantry staple is stocked fresh from vetted local grocery partners.",
    },
    {
        icon: BadgeDollarSign,
        title: "Affordable Prices",
        description:
            "Compare honest store prices, track weekly discounts, and shop within budget with zero hidden charges.",
    },
    {
        icon: Truck,
        title: "Fast Home Delivery",
        description:
            "Place your order online and track every step from store confirmation to doorstep drop-off.",
    },
    {
        icon: ShieldCheck,
        title: "Secure Payment System",
        description:
            "Pay confidently with Cash on Delivery or verified SSLCommerz transactions backed by server validation.",
    },
];

const STEPS = [
    {
        number: "01",
        icon: Store,
        title: "Browse Local Stores",
        description: "Explore groceries across categories and compare prices from trusted neighborhood marts.",
    },
    {
        number: "02",
        icon: ShoppingBasket,
        title: "Build Your Cart",
        description: "Add fresh items, adjust quantities anytime, and see subtotal, savings, and delivery fees.",
    },
    {
        number: "03",
        icon: ClipboardList,
        title: "Choose Payment",
        description: "Enter your delivery address and check out with Cash on Delivery or SSLCommerz.",
    },
    {
        number: "04",
        icon: CheckCircle2,
        title: "Track & Receive",
        description: "Follow live order status updates from store preparation straight to your door.",
    },
];

const CATEGORY_ICON_MAP = {
    "Fresh Produce": Apple,
    "Dairy & Eggs": Milk,
    "Pantry Staples": Wheat,
    Bakery: Croissant,
    Beverages: Coffee,
    "Meat & Fish": Beef,
    Snacks: Cookie,
};

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function HomeClient() {
    const [featured, setFeatured] = useState([]);
    const [offers, setOffers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        let active = true;

        async function loadHomeData() {
            setLoading(true);
            setErrorMsg("");

            const [featRes, offerRes, catRes, storeRes] = await Promise.allSettled([
                apiFetch("/api/products/featured?limit=8"),
                apiFetch("/api/products/offers?limit=4"),
                apiFetch("/api/products/categories"),
                apiFetch("/api/stores"),
            ]);

            if (!active) return;

            if (featRes.status === "fulfilled") {
                setFeatured(featRes.value?.items || []);
            }
            if (offerRes.status === "fulfilled") {
                setOffers(offerRes.value?.items || []);
            }
            if (catRes.status === "fulfilled") {
                setCategories(catRes.value?.categories || []);
            }
            if (storeRes.status === "fulfilled") {
                setStores(storeRes.value?.stores || []);
            }

            if (featRes.status === "rejected" && offerRes.status === "rejected") {
                setErrorMsg("Unable to load live grocery products right now. Please make sure the server is running.");
            }

            setLoading(false);
        }

        loadHomeData();
        return () => {
            active = false;
        };
    }, []);

    function openAIWidget() {
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("gb:open-ai"));
        }
    }

    return (
        <div className="bg-white">
            <HeroSlider />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <SectionHeading
                    eyebrow="Featured Selection"
                    title="Featured Products"
                    subtitle="Fresh picks and everyday bestsellers curated from our partner grocery stores."
                    action={
                        <Link href="/shop" className="gb-btn-outline text-sm">
                            <span>Browse All</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    }
                />

                {loading ? (
                    <ProductGridSkeleton count={8} />
                ) : errorMsg ? (
                    <EmptyState
                        icon={Package}
                        title="Could not load products"
                        description={errorMsg}
                        actionLabel="Go to Shop"
                        actionHref="/shop"
                    />
                ) : featured.length === 0 ? (
                    <EmptyState
                        icon={ShoppingBasket}
                        title="No featured products available"
                        description="New grocery items will appear here as soon as stores stock them."
                        actionLabel="Explore Shop"
                        actionHref="/shop"
                    />
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{ duration: 0.45 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                    >
                        {featured.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </motion.div>
                )}
            </section>

            <section className="bg-[#f4fbf6] border-y border-[#dcece0] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Limited Savings"
                        title="Special Offers"
                        subtitle="Active store discounts on fresh essentials and pantry favorites updated live."
                        action={
                            <Link href="/shop?discountOnly=true" className="gb-btn-primary text-sm">
                                <span>View All Deals</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        }
                    />

                    {loading ? (
                        <ProductGridSkeleton count={4} />
                    ) : offers.length === 0 ? (
                        <EmptyState
                            icon={Tag}
                            title="No active discounts right now"
                            description="Check back soon for weekly grocery markdowns and bundle offers."
                            actionLabel="Browse Shop"
                            actionHref="/shop"
                        />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {offers.map((item, idx) => {
                                const saving = Number(item.price) - Number(item.discountedPrice);
                                return (
                                    <motion.article
                                        key={item._id}
                                        initial={{ opacity: 0, y: 18 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.15 }}
                                        transition={{ duration: 0.4, delay: idx * 0.05 }}
                                        whileHover={{ y: -4 }}
                                        className="rounded-2xl border border-[#dcece0] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:shadow-emerald-900/5 transition-all flex flex-col h-full"
                                    >
                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-50">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                            <span className="absolute top-3 left-3 rounded-full bg-[#15803d] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                                                Save {item.discountPercent}%
                                            </span>
                                        </div>

                                        <div className="p-4 flex flex-col flex-1">
                                            <p className="text-xs font-semibold text-[#15803d] mb-1">
                                                {item.store?.name || "GreenBasket Store"}
                                            </p>
                                            <h3 className="text-base font-bold text-[#111827] line-clamp-2 min-h-[2.8rem]">
                                                {item.name}
                                            </h3>
                                            <p className="text-xs text-[#4b5563] mt-1">
                                                Unit: {item.unit} • Save {formatPrice(saving)}
                                            </p>

                                            <div className="mt-auto pt-4">
                                                <div className="flex items-baseline gap-2 mb-3.5">
                                                    <span className="text-xl font-extrabold text-[#15803d]">
                                                        {formatPrice(item.discountedPrice)}
                                                    </span>
                                                    <span className="text-sm font-medium text-[#6b7280] line-through">
                                                        {formatPrice(item.price)}
                                                    </span>
                                                </div>
                                                <Link
                                                    href={`/products/${item._id}`}
                                                    className="gb-btn-primary w-full text-sm py-2.5"
                                                >
                                                    <span>Shop Now</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        </div>
                                    </motion.article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <SectionHeading
                    eyebrow="Our Advantage"
                    title="Why Choose GreenBasket?"
                    subtitle="Built to make daily grocery shopping faster, clearer, and more dependable for households and stores."
                    align="center"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {BENEFITS.map((benefit, idx) => {
                        const Icon = benefit.icon;
                        return (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.4, delay: idx * 0.06 }}
                                whileHover={{ y: -3 }}
                                className="rounded-2xl border border-[#dcece0] bg-white p-6 flex flex-col h-full shadow-xs hover:border-[#15803d]/50 transition-all"
                            >
                                <div className="h-12 w-12 rounded-2xl bg-[#f4fbf6] border border-[#dcece0] text-[#15803d] flex items-center justify-center mb-4">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-lg font-bold text-[#111827] mb-2">{benefit.title}</h3>
                                <p className="text-sm leading-relaxed text-[#4b5563]">{benefit.description}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            <section className="bg-[#f8faf8] border-y border-[#dcece0] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Quick Browse"
                        title="Shop by Category"
                        subtitle="Jump straight to the aisle you need and filter by price, discount, or availability."
                    />

                    {categories.length === 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                            {Object.keys(CATEGORY_ICON_MAP).map((cat) => {
                                const Icon = CATEGORY_ICON_MAP[cat];
                                return (
                                    <Link
                                        key={cat}
                                        href={`/shop?category=${encodeURIComponent(cat)}`}
                                        className="rounded-2xl border border-[#dcece0] bg-white p-4 text-center hover:border-[#15803d] hover:bg-[#f4fbf6] transition-all flex flex-col items-center gap-2.5"
                                    >
                                        <span className="h-11 w-11 rounded-xl bg-[#f4fbf6] text-[#15803d] flex items-center justify-center">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <span className="text-xs font-bold text-[#111827]">{cat}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
                            {categories.map((cat, idx) => {
                                const Icon = CATEGORY_ICON_MAP[cat] || Package;
                                return (
                                    <motion.div
                                        key={cat}
                                        initial={{ opacity: 0, y: 12 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{ duration: 0.35, delay: idx * 0.04 }}
                                    >
                                        <Link
                                            href={`/shop?category=${encodeURIComponent(cat)}`}
                                            className="rounded-2xl border border-[#dcece0] bg-white p-4 text-center hover:border-[#15803d] hover:bg-[#f4fbf6] transition-all flex flex-col items-center justify-center gap-2.5 h-full min-h-[112px]"
                                        >
                                            <span className="h-11 w-11 rounded-xl bg-[#f4fbf6] border border-[#dcece0] text-[#15803d] flex items-center justify-center">
                                                <Icon className="h-5 w-5" />
                                            </span>
                                            <span className="text-xs font-bold text-[#111827] leading-snug">{cat}</span>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <SectionHeading
                    eyebrow="Simple Workflow"
                    title="How GreenBasket Works"
                    subtitle="From browsing local aisles to receiving fresh groceries at your door in four easy steps."
                    align="center"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.4, delay: idx * 0.06 }}
                                className="relative rounded-2xl border border-[#dcece0] bg-white p-6 flex flex-col h-full"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className="h-11 w-11 rounded-xl bg-[#15803d] text-white flex items-center justify-center">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <span className="text-2xl font-extrabold text-[#dcece0]">{step.number}</span>
                                </div>
                                <h3 className="text-lg font-bold text-[#111827] mb-2">{step.title}</h3>
                                <p className="text-sm leading-relaxed text-[#4b5563]">{step.description}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {stores.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
                    <SectionHeading
                        eyebrow="Trusted Vendors"
                        title="Partner Grocery Stores"
                        subtitle="Every order is fulfilled directly by verified local stores on GreenBasket."
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {stores.map((store) => (
                            <div
                                key={store._id}
                                className="rounded-2xl border border-[#dcece0] bg-[#f4fbf6] p-6 flex flex-col sm:flex-row sm:items-center gap-5 h-full"
                            >
                                <div className="h-16 w-16 rounded-2xl overflow-hidden bg-[#15803d] text-white flex items-center justify-center shrink-0">
                                    {store.logo ? (
                                        <img src={store.logo} alt={store.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <Store className="h-7 w-7" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                    <h3 className="text-lg font-bold text-[#111827] truncate">{store.name}</h3>
                                    <p className="text-sm text-[#4b5563] line-clamp-2">{store.description}</p>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803d] pt-1">
                                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{store.address}</span>
                                    </p>
                                </div>
                                <Link
                                    href={`/shop?store=${store._id}`}
                                    className="gb-btn-outline text-xs sm:text-sm shrink-0"
                                >
                                    Shop Store
                                </Link>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45 }}
                    className="rounded-3xl bg-gradient-to-r from-[#15803d] to-[#166534] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
                >
                    <div className="max-w-2xl space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                            <Sparkles className="h-3.5 w-3.5" />
                            Powered by Google Gemini
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                            Not sure what to buy for the week?
                        </h2>
                        <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
                            Ask our AI Grocery Assistant for meal-based shopping lists, unit advice, and real-time in-stock alternatives straight from our marketplace catalogue.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={openAIWidget}
                            className="inline-flex items-center gap-2 rounded-xl bg-white text-[#15803d] font-bold px-6 py-3 text-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                            <Sparkles className="h-4 w-4" />
                            Open AI Assistant
                        </button>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 text-white font-semibold px-6 py-3 text-sm hover:bg-white/20 transition-colors"
                        >
                            Browse Shop
                        </Link>
                    </div>
                </motion.div>
            </section>
        </div>
    );
}
