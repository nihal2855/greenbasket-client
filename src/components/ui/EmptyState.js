import Link from "next/link";
import { PackageOpen } from "lucide-react";

export default function EmptyState({
    icon: Icon = PackageOpen,
    title = "Nothing here yet",
    description = "Check back soon for fresh updates.",
    actionLabel,
    actionHref,
    onAction,
}) {
    return (
        <div className="w-full rounded-3xl border border-dashed border-[#dcece0] bg-[#f4fbf6]/60 px-6 py-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-white border border-[#dcece0] text-[#15803d] flex items-center justify-center shadow-sm">
                <Icon className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
            <p className="max-w-md text-sm leading-relaxed text-[#4b5563]">{description}</p>
            {actionLabel && actionHref && (
                <Link href={actionHref} className="gb-btn-primary text-sm mt-2">
                    {actionLabel}
                </Link>
            )}
            {actionLabel && !actionHref && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className="gb-btn-primary text-sm mt-2 cursor-pointer"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
