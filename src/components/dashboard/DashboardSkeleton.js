export default function DashboardSkeleton({ cards = 4 }) {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="space-y-2">
                <div className="h-7 w-56 rounded-lg bg-emerald-100" />
                <div className="h-4 w-80 max-w-full rounded-lg bg-gray-100" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {Array.from({ length: cards }).map((_, idx) => (
                    <div key={idx} className="h-28 rounded-2xl bg-white border border-[#dcece0]" />
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 h-72 rounded-2xl bg-white border border-[#dcece0]" />
                <div className="lg:col-span-5 h-72 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
            <div className="h-64 rounded-2xl bg-white border border-[#dcece0]" />
        </div>
    );
}
