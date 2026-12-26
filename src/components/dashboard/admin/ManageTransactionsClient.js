"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Receipt, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";

const STATUS_FILTERS = ["All", "Paid", "Pending", "Failed", "Cancelled"];

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDateTime(value) {
    if (!value) return "-";
    return new Date(value).toLocaleString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function ManageTransactionsClient() {
    const [statusFilter, setStatusFilter] = useState("All");
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        let active = true;
        async function loadTransactions() {
            setLoading(true);
            setErrorMsg("");
            try {
                const query =
                    statusFilter !== "All"
                        ? `?status=${encodeURIComponent(statusFilter)}`
                        : "";
                const data = await apiFetch(`/api/admin/transactions${query}`);
                if (!active) return;
                setTransactions(Array.isArray(data?.transactions) ? data.transactions : []);
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Unable to fetch payment transactions.");
            } finally {
                if (active) setLoading(false);
            }
        }
        loadTransactions();
        return () => {
            active = false;
        };
    }, [statusFilter, reloadTick]);

    const paidTotal = transactions
        .filter((tx) => tx.status === "Paid")
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    if (loading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-56 rounded-lg bg-emerald-100" />
                <div className="h-72 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Manage Transactions
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Audit COD and SSLCommerz transactions and filter records by payment status.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    {transactions.length > 0 && statusFilter === "Paid" && (
                        <span className="rounded-xl bg-[#f4fbf6] border border-[#dcece0] px-3.5 py-2 text-xs font-bold text-[#15803d]">
                            Paid Total: {formatPrice(paidTotal)}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => setReloadTick((prev) => prev + 1)}
                        className="gb-btn-outline text-sm cursor-pointer"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                    {STATUS_FILTERS.map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${statusFilter === status
                                    ? "bg-[#15803d] text-white border-[#15803d]"
                                    : "bg-white text-[#374151] border-[#dcece0] hover:border-[#15803d] hover:text-[#15803d]"
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                <p className="text-xs font-semibold text-[#4b5563]">
                    {transactions.length} transaction{transactions.length === 1 ? "" : "s"}
                </p>
            </div>

            {errorMsg ? (
                <EmptyState
                    icon={AlertCircle}
                    title="Could not load transactions"
                    description={errorMsg}
                    actionLabel="Retry"
                    onAction={() => setReloadTick((prev) => prev + 1)}
                />
            ) : transactions.length === 0 ? (
                <EmptyState
                    icon={Receipt}
                    title="No payment transactions are available"
                    description={
                        statusFilter === "All"
                            ? "Transactions will appear here once customers place COD or SSLCommerz orders."
                            : `No transactions match the ${statusFilter} payment status.`
                    }
                    actionLabel={statusFilter !== "All" ? "Show All Transactions" : undefined}
                    onAction={statusFilter !== "All" ? () => setStatusFilter("All") : undefined}
                />
            ) : (
                <div className="rounded-2xl border border-[#dcece0] bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[880px]">
                            <thead>
                                <tr className="border-b border-[#dcece0] bg-[#f4fbf6] text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                                    <th className="py-3.5 px-4">Transaction ID</th>
                                    <th className="py-3.5 px-4">Order Number(s)</th>
                                    <th className="py-3.5 px-4">Customer</th>
                                    <th className="py-3.5 px-4">Method</th>
                                    <th className="py-3.5 px-4">Amount</th>
                                    <th className="py-3.5 px-4">Status</th>
                                    <th className="py-3.5 px-4">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#edf4ef] text-sm">
                                {transactions.map((tx) => (
                                    <tr key={tx._id} className="hover:bg-[#f8faf8]">
                                        <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#111827] whitespace-nowrap">
                                            {tx.transactionId}
                                        </td>
                                        <td className="py-3.5 px-4 text-xs font-semibold text-[#374151]">
                                            {Array.isArray(tx.orderNumbers) && tx.orderNumbers.length > 0
                                                ? tx.orderNumbers.join(", ")
                                                : "-"}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <p className="font-semibold text-[#111827]">
                                                {tx.customer?.name || "Unknown"}
                                            </p>
                                            <p className="text-xs text-[#4b5563]">
                                                {tx.customer?.email || ""}
                                            </p>
                                        </td>
                                        <td className="py-3.5 px-4 text-xs font-bold text-[#374151] whitespace-nowrap">
                                            {tx.method}
                                        </td>
                                        <td className="py-3.5 px-4 font-extrabold text-[#111827] whitespace-nowrap">
                                            {formatPrice(tx.amount)}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <StatusBadge status={tx.status} type="payment" />
                                        </td>
                                        <td className="py-3.5 px-4 text-xs text-[#4b5563] whitespace-nowrap">
                                            {formatDateTime(tx.paidAt || tx.createdAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
