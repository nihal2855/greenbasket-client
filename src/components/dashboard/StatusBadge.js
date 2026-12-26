const ORDER_STYLE_MAP = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
    Processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "Ready for Delivery": "bg-cyan-50 text-cyan-700 border-cyan-200",
    "Out for Delivery": "bg-purple-50 text-purple-700 border-purple-200",
    Delivered: "bg-emerald-50 text-[#15803d] border-[#dcece0]",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const PAYMENT_STYLE_MAP = {
    Paid: "bg-emerald-50 text-[#15803d] border-[#dcece0]",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Unpaid: "bg-amber-50 text-amber-700 border-amber-200",
    Failed: "bg-red-50 text-red-700 border-red-200",
    Cancelled: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function StatusBadge({ status, type = "order" }) {
    const styles =
        type === "payment"
            ? PAYMENT_STYLE_MAP[status] || "bg-gray-100 text-gray-700 border-gray-200"
            : ORDER_STYLE_MAP[status] || "bg-gray-100 text-gray-700 border-gray-200";

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${styles}`}
        >
            {status || "Unknown"}
        </span>
    );
}
