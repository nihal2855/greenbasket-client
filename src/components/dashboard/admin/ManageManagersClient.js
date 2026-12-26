"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
    AlertCircle,
    Loader2,
    Power,
    RefreshCw,
    Store,
    Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import EmptyState from "@/components/ui/EmptyState";

function formatDate(value) {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function ManageManagersClient() {
    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadManagers() {
            setLoading(true);
            setErrorMsg("");
            try {
                const data = await apiFetch("/api/admin/managers");
                if (!active) return;
                setManagers(Array.isArray(data?.managers) ? data.managers : []);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to fetch registered store managers.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadManagers();
        return () => {
            active = false;
        };
    }, [reloadTick]);

    async function handleToggleActive(manager) {
        const nextStatus = !manager.isActive;
        setBusyId(manager._id);
        try {
            const data = await apiFetch(`/api/admin/managers/${manager._id}/status`, {
                method: "PATCH",
                body: { isActive: nextStatus },
            });
            setManagers((prev) =>
                prev.map((m) => (m._id === manager._id ? data.manager : m))
            );
            toast.success(data?.message || `Account ${nextStatus ? "activated" : "deactivated"}`);
        } catch (err) {
            toast.error(err.message || "Failed to update manager status");
        } finally {
            setBusyId("");
        }
    }

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-60 rounded-lg bg-emerald-100" />
                <div className="h-72 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Manage Store Managers
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Review registered partner store managers and activate or deactivate their access.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setReloadTick((prev) => prev + 1)}
                    className="gb-btn-outline text-sm cursor-pointer"
                >
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </button>
            </div>

            {errorMsg ? (
                <EmptyState
                    icon={AlertCircle}
                    title="Could not load managers"
                    description={errorMsg}
                    actionLabel="Retry"
                    onAction={() => setReloadTick((prev) => prev + 1)}
                />
            ) : managers.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No store managers registered"
                    description="Accounts registered with the Store Manager role will appear here."
                />
            ) : (
                <div className="rounded-2xl border border-[#dcece0] bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[780px]">
                            <thead>
                                <tr className="border-b border-[#dcece0] bg-[#f4fbf6] text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                                    <th className="py-3.5 px-4">Manager</th>
                                    <th className="py-3.5 px-4">Assigned Store</th>
                                    <th className="py-3.5 px-4">Joined</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#edf4ef] text-sm">
                                {managers.map((manager) => {
                                    const isBusy = busyId === manager._id;
                                    const initial = manager.name?.trim()?.[0]?.toUpperCase() || "M";
                                    const storeObj = manager.assignedStore;

                                    return (
                                        <tr key={manager._id} className="hover:bg-[#f8faf8]">
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    {manager.photoURL ? (
                                                        <img
                                                            src={manager.photoURL}
                                                            alt={manager.name}
                                                            className="h-10 w-10 rounded-full object-cover border border-[#dcece0] shrink-0"
                                                        />
                                                    ) : (
                                                        <span className="h-10 w-10 rounded-full bg-[#15803d] text-white text-sm font-extrabold flex items-center justify-center shrink-0">
                                                            {initial}
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#111827] truncate">{manager.name}</p>
                                                        <p className="text-xs text-[#4b5563] truncate">{manager.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                {storeObj ? (
                                                    <div className="space-y-0.5">
                                                        <p className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
                                                            <Store className="h-3.5 w-3.5 text-[#15803d] shrink-0" />
                                                            {storeObj.name}
                                                        </p>
                                                        <p className="text-xs text-[#4b5563]">{storeObj.address}</p>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-[#6b7280]">No store assigned</span>
                                                )}
                                            </td>
                                            <td className="py-3.5 px-4 text-[#4b5563] whitespace-nowrap">
                                                {formatDate(manager.createdAt)}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${manager.isActive
                                                            ? "bg-emerald-50 text-[#15803d] border-[#dcece0]"
                                                            : "bg-red-50 text-red-700 border-red-200"
                                                        }`}
                                                >
                                                    {manager.isActive ? "Active" : "Deactivated"}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 text-right">
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleToggleActive(manager)}
                                                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer ${manager.isActive
                                                            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                                                            : "border-[#dcece0] bg-[#f4fbf6] text-[#15803d] hover:bg-[#e6f6ea]"
                                                        }`}
                                                >
                                                    {isBusy ? (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    ) : (
                                                        <Power className="h-3.5 w-3.5" />
                                                    )}
                                                    <span>{manager.isActive ? "Deactivate" : "Activate"}</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
