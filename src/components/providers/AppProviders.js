"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

export default function AppProviders({ children }) {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "unconfigured";

    return (
        <GoogleOAuthProvider clientId={clientId}>
            <AuthProvider>
                <CartProvider>
                    {children}
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 3200,
                            style: {
                                borderRadius: "12px",
                                background: "#ffffff",
                                color: "#111827",
                                border: "1px solid #dcece0",
                                boxShadow: "0 12px 24px -12px rgba(17, 24, 39, 0.18)",
                                fontSize: "14px",
                                fontWeight: 500,
                            },
                            success: {
                                iconTheme: {
                                    primary: "#15803d",
                                    secondary: "#ffffff",
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: "#dc2626",
                                    secondary: "#ffffff",
                                },
                            },
                        }}
                    />
                </CartProvider>
            </AuthProvider>
        </GoogleOAuthProvider>
    );
}
