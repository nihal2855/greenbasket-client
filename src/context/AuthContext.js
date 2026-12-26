"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

const AuthContext = createContext(null);

export function getDashboardPath(role) {
    if (role === "admin") return "/dashboard/admin";
    if (role === "manager") return "/dashboard/manager";
    return "/dashboard/customer";
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const data = await apiFetch("/api/auth/me");
            setUser(data?.user || null);
            return data?.user || null;
        } catch {
            setUser(null);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    const login = useCallback(async (email, password) => {
        const data = await apiFetch("/api/auth/login", {
            method: "POST",
            body: { email, password },
        });
        setUser(data.user);
        return data;
    }, []);

    const register = useCallback(async (payload) => {
        return apiFetch("/api/auth/register", {
            method: "POST",
            body: payload,
        });
    }, []);

    const googleLogin = useCallback(async (credential, role) => {
        const data = await apiFetch("/api/auth/google", {
            method: "POST",
            body: { credential, role },
        });
        setUser(data.user);
        return data;
    }, []);

    const logout = useCallback(async () => {
        try {
            await apiFetch("/api/auth/logout", { method: "POST" });
        } finally {
            setUser(null);
        }
    }, []);

    const updateProfile = useCallback(async (payload) => {
        const data = await apiFetch("/api/auth/profile", {
            method: "PATCH",
            body: payload,
        });
        setUser(data.user);
        return data;
    }, []);

    const value = useMemo(
        () => ({
            user,
            loading,
            refreshUser,
            login,
            register,
            googleLogin,
            logout,
            updateProfile,
            getDashboardPath,
        }),
        [user, loading, refreshUser, login, register, googleLogin, logout, updateProfile]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return ctx;
}
