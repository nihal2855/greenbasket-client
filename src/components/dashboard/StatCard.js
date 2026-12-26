const TONE_MAP = {
    green: "bg-[#f4fbf6] text-[#15803d] border-[#dcece0]",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    red: "bg-red-50 text-red-600 border-red-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function StatCard({
    label,
    value,
    helper,
    icon: Icon,
    tone = "green",
}) {
    const iconTone = TONE_MAP[tone] || TONE_MAP.green;

    return (
        <div className="rounded-2xl border border-[#dcece0] bg-white p-5 shadow-xs flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#6b7280] truncate">
                        {label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight break-words">
                        {value}
                    </p>
                </div>
                {Icon && (
                    <span
                        className={`h-11 w-11 rounded-2xl border flex items-center justify-center shrink-0 ${iconTone}`}
                    >
                        <Icon className="h-5 w-5" />
                    </span>
                )}
            </div>
            {helper && <p className="text-xs font-medium text-[#4b5563]">{helper}</p>}
        </div>
    );
}
