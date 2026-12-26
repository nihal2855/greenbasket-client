import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/ui/Logo";

function XLogo({ className = "h-4 w-4" }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

export default function Footer() {
    return (
        <footer className="bg-[#f4fbf6] border-t border-[#dcece0] mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                    <div className="space-y-4">
                        <Logo />
                        <p className="text-sm leading-relaxed text-[#4b5563]">
                            Smart grocery marketplace connecting households with trusted local stores for fresh essentials and fast doorstep delivery.
                        </p>
                        <div className="flex items-center gap-2.5">
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GreenBasket on X"
                                className="h-9 w-9 rounded-xl border border-[#dcece0] bg-white text-[#111827] hover:bg-[#15803d] hover:border-[#15803d] hover:text-white flex items-center justify-center transition-colors"
                            >
                                <XLogo />
                            </a>
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GreenBasket on Facebook"
                                className="h-9 w-9 rounded-xl border border-[#dcece0] bg-white text-[#111827] hover:bg-[#15803d] hover:border-[#15803d] hover:text-white flex items-center justify-center transition-colors text-xs font-extrabold"
                            >
                                f
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GreenBasket on Instagram"
                                className="h-9 w-9 rounded-xl border border-[#dcece0] bg-white text-[#111827] hover:bg-[#15803d] hover:border-[#15803d] hover:text-white flex items-center justify-center transition-colors text-xs font-extrabold"
                            >
                                in
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827] mb-4">
                            Quick Links
                        </h3>
                        <ul className="space-y-2.5 text-sm text-[#4b5563]">
                            <li>
                                <Link href="/" className="hover:text-[#15803d] transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop" className="hover:text-[#15803d] transition-colors">
                                    All Groceries
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?discountOnly=true" className="hover:text-[#15803d] transition-colors">
                                    Special Offers
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="hover:text-[#15803d] transition-colors">
                                    Become a Store Partner
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827] mb-4">
                            Categories
                        </h3>
                        <ul className="space-y-2.5 text-sm text-[#4b5563]">
                            <li>
                                <Link href="/shop?category=Fresh%20Produce" className="hover:text-[#15803d] transition-colors">
                                    Fresh Produce
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?category=Dairy%20%26%20Eggs" className="hover:text-[#15803d] transition-colors">
                                    Dairy & Eggs
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?category=Pantry%20Staples" className="hover:text-[#15803d] transition-colors">
                                    Pantry Staples
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?category=Beverages" className="hover:text-[#15803d] transition-colors">
                                    Beverages & Snacks
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#111827] mb-4">
                            Contact
                        </h3>
                        <ul className="space-y-3 text-sm text-[#4b5563]">
                            <li className="flex items-start gap-2.5">
                                <MapPin className="h-4 w-4 text-[#15803d] mt-0.5 shrink-0" />
                                <span>Road 27, Dhanmondi, Dhaka 1209, Bangladesh</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Phone className="h-4 w-4 text-[#15803d] shrink-0" />
                                <span>+880 1700-000000</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Mail className="h-4 w-4 text-[#15803d] shrink-0" />
                                <span>support@greenbasket.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 pt-6 border-t border-[#dcece0] flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#4b5563]">
                    <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                        <Link
                            href="/privacy-policy"
                            className="font-medium hover:text-[#15803d] transition-colors whitespace-nowrap"
                        >
                            Privacy Policy
                        </Link>
                        <Link
                            href="/terms-of-service"
                            className="font-medium hover:text-[#15803d] transition-colors whitespace-nowrap"
                        >
                            Terms of Service
                        </Link>
                    </div>
                    <p className="text-center md:text-right">
                        Fresh groceries delivered with secure COD and SSLCommerz payments.
                    </p>
                </div>
            </div>
        </footer>
    );
}
