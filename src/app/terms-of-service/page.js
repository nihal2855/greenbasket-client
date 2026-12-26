import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    FileText,
    Mail,
    MapPin,
    ShieldCheck,
} from "lucide-react";

export const metadata = {
    title: "Terms of Service | GreenBasket",
    description:
        "Review the terms and conditions governing accounts, grocery orders, payments, store listings, and the AI assistant on GreenBasket.",
};

const TERMS_SECTIONS = [
    {
        id: "acceptance-of-terms",
        title: "1. Acceptance of Terms",
        paragraphs: [
            "By accessing or using GreenBasket, including browsing our catalog, placing grocery orders, managing a partner store, or using the AI Grocery Assistant, you agree to comply with these Terms of Service and our Privacy Policy.",
            "If you do not agree with any part of these terms, please refrain from using the platform.",
        ],
        bullets: [],
    },
    {
        id: "accounts-and-roles",
        title: "2. Accounts and Platform Roles",
        paragraphs: [
            "To place orders or manage store operations, you must register an account with accurate information and keep your login credentials secure. You are responsible for activity performed under your account.",
        ],
        bullets: [
            "Customers may browse groceries, manage their shopping cart, place orders, track order statuses, and update their profile.",
            "Store Managers are responsible for maintaining accurate product details, prices, stock levels, and order fulfillment strictly for their assigned store.",
            "Administrators oversee marketplace integrity, transaction audits, and account activation or deactivation where policy violations or security risks occur.",
        ],
    },
    {
        id: "products-and-pricing",
        title: "3. Product Listings, Pricing, and Availability",
        paragraphs: [
            "All prices on GreenBasket are listed in Bangladeshi Taka (৳ / BDT) and reflect information supplied by partner grocery stores.",
        ],
        bullets: [
            "Subtotals, eligible discounts, per-store delivery charges, and final payable amounts are calculated and validated on the GreenBasket server during checkout.",
            "Product availability changes in real time; adding an item to your cart does not reserve stock until checkout is confirmed.",
            "Orders containing products from multiple partner stores are split per store so each store can dispatch fresh items separately.",
        ],
    },
    {
        id: "orders-and-cancellations",
        title: "4. Orders, Delivery, and Cancellations",
        paragraphs: [
            "Customers must provide a valid contact number and complete delivery address at checkout so partner stores can deliver orders smoothly.",
        ],
        bullets: [
            "Orders may be cancelled by the customer from the My Orders page while their status is Pending or Confirmed.",
            "Once an order moves into Processing, Ready for Delivery, Out for Delivery, or Delivered, self-service cancellation is no longer available.",
            "Delivery timelines may vary based on store readiness, item availability, traffic, or weather conditions.",
        ],
    },
    {
        id: "payments-and-refunds",
        title: "5. Payments and Failed Transactions",
        paragraphs: [
            "GreenBasket supports Cash on Delivery (COD) and online payments processed through SSLCommerz.",
        ],
        bullets: [
            "For COD orders, payment is due in cash upon delivery at the provided address.",
            "For SSLCommerz orders, transactions are validated server-side before an order is confirmed as paid.",
            "If an online payment session fails or is cancelled, no order funds are captured by GreenBasket, and your cart items remain available so you can retry checkout.",
        ],
    },
    {
        id: "ai-grocery-assistant",
        title: "6. AI Grocery Assistant",
        paragraphs: [
            "The integrated AI Grocery Assistant is powered by Google Gemini and references available items from the GreenBasket catalog to help with meal ideas, shopping lists, and unit guidance.",
            "AI-generated suggestions are provided for convenience only. Please double-check ingredient suitability, dietary restrictions, allergens, current prices, and pack sizes on the product details page before placing an order.",
        ],
        bullets: [],
    },
    {
        id: "prohibited-conduct",
        title: "7. Prohibited Conduct",
        paragraphs: [
            "When using GreenBasket, you agree not to engage in any of the following activities:",
        ],
        bullets: [
            "Placing fraudulent orders, providing false contact or delivery details, or abusing payment callbacks.",
            "Attempting to bypass role-based access controls, probe server APIs, or access another user's or store's private data.",
            "Uploading misleading, infringing, or harmful product descriptions, logos, or images.",
            "Interfering with the availability or performance of the marketplace or AI chat service.",
        ],
    },
    {
        id: "liability-and-law",
        title: "8. Limitation of Liability and Governing Law",
        paragraphs: [
            "GreenBasket acts as a smart marketplace connecting customers with independent local grocery stores. While we work to keep listings, inventory, and service uptime accurate and reliable, GreenBasket is not liable for indirect or consequential losses arising from temporary outages, third-party payment gateway interruptions, or inaccurate store-provided descriptions.",
            "These Terms of Service are governed by and interpreted in accordance with the laws of Bangladesh.",
        ],
        bullets: [],
    },
];

export default function TermsOfServicePage() {
    return (
        <main className="min-h-screen bg-[#f8faf8] py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="rounded-3xl border border-[#dcece0] bg-[#f4fbf6] p-6 sm:p-9 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dcece0] px-3.5 py-1 text-xs font-bold text-[#15803d]">
                            <FileText className="h-3.5 w-3.5" />
                            Platform Terms
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4b5563]">
                            <Calendar className="h-3.5 w-3.5 text-[#15803d]" />
                            Last Updated: December 26, 2026
                        </span>
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                            Terms of Service
                        </h1>
                        <p className="text-sm sm:text-base text-[#4b5563] leading-relaxed max-w-2xl">
                            These terms outline the rules and responsibilities for customers, store managers, and
                            visitors using the GreenBasket grocery marketplace.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                        {TERMS_SECTIONS.map((section) => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                className="rounded-full border border-[#dcece0] bg-white px-3 py-1 text-xs font-semibold text-[#374151] hover:border-[#15803d] hover:text-[#15803d] transition-colors"
                            >
                                {section.title}
                            </a>
                        ))}
                    </div>
                </div>

                <article className="rounded-3xl border border-[#dcece0] bg-white p-6 sm:p-10 shadow-xs divide-y divide-[#edf4ef]">
                    {TERMS_SECTIONS.map((section) => (
                        <section
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-24 py-6 first:pt-0 last:pb-0 space-y-3"
                        >
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
                                {section.title}
                            </h2>
                            {section.paragraphs.map((text, idx) => (
                                <p key={idx} className="text-sm sm:text-[15px] leading-relaxed text-[#4b5563]">
                                    {text}
                                </p>
                            ))}
                            {section.bullets.length > 0 && (
                                <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] leading-relaxed text-[#4b5563]">
                                    {section.bullets.map((item, idx) => (
                                        <li key={idx}>{item}</li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}

                    <section className="py-6 pb-0 space-y-3">
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
                            9. Contact Information
                        </h2>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#4b5563]">
                            For questions about these terms, orders, or partner store policies, please contact
                            GreenBasket support:
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                            <a
                                href="mailto:support@greenbasket.com"
                                className="inline-flex items-center gap-2 rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:border-[#15803d] hover:text-[#15803d] transition-colors"
                            >
                                <Mail className="h-4 w-4 text-[#15803d]" />
                                support@greenbasket.com
                            </a>
                            <span className="inline-flex items-center gap-2 rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-2.5 text-sm font-semibold text-[#4b5563]">
                                <MapPin className="h-4 w-4 text-[#15803d]" />
                                Dhaka, Bangladesh
                            </span>
                        </div>
                    </section>
                </article>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                    <Link href="/" className="gb-btn-outline w-full sm:w-auto text-sm">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Home
                    </Link>
                    <Link href="/privacy-policy" className="gb-btn-primary w-full sm:w-auto text-sm">
                        <ShieldCheck className="h-4 w-4" />
                        Read Privacy Policy
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </main>
    );
}
