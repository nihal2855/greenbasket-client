import { Suspense } from "react";
import { Manrope } from "next/font/google";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";
import SiteChrome from "@/components/layout/SiteChrome";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata = {
  title: "GreenBasket — Smart Grocery Marketplace & Delivery",
  description:
    "Order farm-fresh produce, dairy, pantry staples, and daily essentials from trusted local grocery stores with fast doorstep delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={manrope.variable}>
      <body className="min-h-screen bg-white text-[#111827] antialiased overflow-x-hidden">
        <AppProviders>
          <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <SiteChrome>{children}</SiteChrome>
          </Suspense>
        </AppProviders>
      </body>
    </html>
  );
}
