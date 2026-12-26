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
    title: "Privacy Policy | GreenBasket",
    description:
        "Learn how GreenBasket collects, uses, and protects your personal information across our grocery marketplace and AI assistant.",
};

const POLICY_SECTIONS = [
    {
        id: "information-we-collect",
        title: "1. Information We Collect",
        paragraphs: [
            "When you create an account, place a grocery order, or interact with GreenBasket, we collect only the information needed to operate the marketplace smoothly and fulfill your deliveries.",
        ],
        bullets: [
            "Account details such as your full name, email address, password (stored securely as a salted bcrypt hash), profile photo URL, and assigned role (Customer, Store Manager, or Admin).",
            "Google sign-in profile information (name, email, and avatar) if you choose to log in using Google OAuth.",
            "Order and delivery information including receiver name, contact number, delivery address, shopping cart items, order history, and payment method status.",
            "Store management content submitted by Store Managers, including store descriptions, addresses, logos, product details, pricing, stock levels, and uploaded product images.",
            "Messages sent to the GreenBasket AI Grocery Assistant so we can generate relevant meal planning and product suggestions.",
        ],
    },
    {
        id: "how-we-use-information",
        title: "2. How We Use Your Information",
        paragraphs: [
            "Your information is used strictly to deliver, maintain, and improve GreenBasket services. We do not sell your personal information to third parties.",
        ],
        bullets: [
            "To authenticate your account, keep your session active, and enforce role-based access to Customer, Store Manager, and Admin dashboards.",
            "To route your orders to the appropriate partner grocery store, calculate totals and discounts accurately on our servers, and coordinate delivery updates.",
            "To process Cash on Delivery (COD) orders and validate online payments completed through SSLCommerz.",
            "To send essential transactional or account-related notifications when needed.",
            "To power the AI Grocery Assistant using live product catalog availability without sharing unrelated private account records.",
        ],
    },
    {
        id: "cookies-and-sessions",
        title: "3. Cookies and Authentication",
        paragraphs: [
            "GreenBasket uses essential httpOnly cookies to store signed JWT authentication tokens. These cookies protect your session from unauthorized browser script access and keep you signed in across page reloads and dashboard routes.",
            "Disabling essential cookies in your browser will prevent you from logging in, managing your cart, checking out, or accessing protected account pages.",
        ],
        bullets: [],
    },
    {
        id: "payments-and-security",
        title: "4. Payments and Data Security",
        paragraphs: [
            "Online payments are handled directly through SSLCommerz. GreenBasket does not collect, process, or store your full credit/debit card numbers, CVV codes, or mobile banking PINs on our servers.",
            "Every checkout amount, discount, stock check, and payment callback is verified server-side before marking transactions as paid. We also use encrypted HTTPS communication, password hashing, CORS origin restrictions, and role-based authorization checks to protect your data.",
        ],
        bullets: [],
    },
    {
        id: "third-party-services",
        title: "5. Third-Party Services",
        paragraphs: [
            "To provide a reliable grocery marketplace experience, GreenBasket integrates with trusted third-party service providers. Each provider processes only the data required for its function under its own privacy standards:",
        ],
        bullets: [
            "Google OAuth for optional Google account authentication.",
            "SSLCommerz for secure card, mobile banking, and net banking payment processing.",
            "Google Gemini API to generate responses for the GreenBasket AI Grocery Assistant.",
            "Cloud database, email SMTP, and web hosting infrastructure used to run the platform.",
        ],
    },
    {
        id: "your-rights",
        title: "6. Your Controls and Data Rights",
        paragraphs: [
            "You remain in control of the information associated with your GreenBasket account.",
        ],
        bullets: [
            "Update your name, phone number, profile photo URL, and default delivery address anytime from your Profile Management page.",
            "Cancel eligible orders directly from your My Orders page while their status is Pending or Confirmed.",
            "Request account deactivation or removal of your personal data by contacting our support team (note that completed transaction records may be retained where required for accounting and audit purposes).",
        ],
    },
    {
        id: "policy-updates",
        title: "7. Changes to This Policy",
        paragraphs: [
            "We may update this Privacy Policy periodically as we add features or update third-party integrations. Any changes will be published on this page with an updated revision date. Continued use of GreenBasket after updates are posted indicates your acceptance of the revised policy.",
        ],
        bullets: [],
    },
];

export default function PrivacyPolicyPage() {
    return (
        <main className="min-h-screen bg-[#f8faf8] py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="rounded-3xl border border-[#dcece0] bg-[#f4fbf6] p-6 sm:p-9 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dcece0] px-3.5 py-1 text-xs font-bold text-[#15803d]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Legal & Privacy
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4b5563]">
                            <Calendar className="h-3.5 w-3.5 text-[#15803d]" />
                            Last Updated: December 26, 2026
                        </span>
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                            Privacy Policy
                        </h1>
                        <p className="text-sm sm:text-base text-[#4b5563] leading-relaxed max-w-2xl">
                            Your privacy matters to us. This policy explains what data GreenBasket collects, why
                            we need it, and how we keep your grocery account and orders protected.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                        {POLICY_SECTIONS.map((section) => (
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
                    {POLICY_SECTIONS.map((section) => (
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
                            8. Contact Us
                        </h2>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#4b5563]">
                            If you have questions about this Privacy Policy or how your data is handled, reach out
                            to our support team:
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
                    <Link href="/terms-of-service" className="gb-btn-primary w-full sm:w-auto text-sm">
                        <FileText className="h-4 w-4" />
                        Read Terms of Service
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </main>
    );
}
