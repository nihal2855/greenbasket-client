"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const EMPTY_SUMMARY = {
    totalQuantity: 0,
    subtotal: 0,
    discount: 0,
    deliveryCharge: 0,
    totalAmount: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { user, loading: authLoading } = useAuth();
    const [items, setItems] = useState([]);
    const [summary, setSummary] = useState(EMPTY_SUMMARY);
    const [loading, setLoading] = useState(false);

    const applyCartState = useCallback((data) => {
        setItems(Array.isArray(data?.items) ? data.items : []);
        setSummary(data?.summary || EMPTY_SUMMARY);
    }, []);

    const fetchCart = useCallback(async () => {
        if (!user) {
            setItems([]);
            setSummary(EMPTY_SUMMARY);
            return;
        }
        setLoading(true);
        try {
            const data = await apiFetch("/api/cart");
            applyCartState(data);
        } catch {
            setItems([]);
            setSummary(EMPTY_SUMMARY);
        } finally {
            setLoading(false);
        }
    }, [user, applyCartState]);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            setItems([]);
            setSummary(EMPTY_SUMMARY);
            return;
        }
        fetchCart();
    }, [user, authLoading, fetchCart]);

    const addToCart = useCallback(
        async (productId, quantity = 1) => {
            if (!user) {
                return { ok: false, requiresAuth: true, message: "Please log in to add items to your cart" };
            }
            try {
                const data = await apiFetch("/api/cart/items", {
                    method: "POST",
                    body: { productId, quantity },
                });
                applyCartState(data);
                toast.success("Added to your cart");
                return { ok: true, requiresAuth: false };
            } catch (err) {
                toast.error(err.message || "Failed to add item to cart");
                return { ok: false, requiresAuth: false, message: err.message };
            }
        },
        [user, applyCartState]
    );

    const updateQuantity = useCallback(
        async (productId, quantity) => {
            if (quantity < 1) return false;
            try {
                const data = await apiFetch(`/api/cart/items/${productId}`, {
                    method: "PATCH",
                    body: { quantity },
                });
                applyCartState(data);
                return true;
            } catch (err) {
                toast.error(err.message || "Unable to update quantity");
                return false;
            }
        },
        [applyCartState]
    );

    const removeFromCart = useCallback(
        async (productId) => {
            try {
                const data = await apiFetch(`/api/cart/items/${productId}`, {
                    method: "DELETE",
                });
                applyCartState(data);
                toast.success("Item removed from cart");
                return true;
            } catch (err) {
                toast.error(err.message || "Failed to remove item");
                return false;
            }
        },
        [applyCartState]
    );

    const clearCart = useCallback(async () => {
        try {
            const data = await apiFetch("/api/cart", { method: "DELETE" });
            applyCartState(data);
        } catch {
            setItems([]);
            setSummary(EMPTY_SUMMARY);
        }
    }, [applyCartState]);

    const value = useMemo(
        () => ({
            items,
            summary,
            cartCount: summary.totalQuantity || 0,
            loading,
            fetchCart,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
        }),
        [items, summary, loading, fetchCart, addToCart, updateQuantity, removeFromCart, clearCart]
    );

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) {
        throw new Error("useCart must be used inside CartProvider");
    }
    return ctx;
}
