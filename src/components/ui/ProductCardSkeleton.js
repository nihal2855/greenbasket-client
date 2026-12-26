export function ProductCardSkeleton() {
    return (
        <div className="rounded-2xl border border-[#dcece0] bg-white overflow-hidden animate-pulse flex flex-col h-full">
            <div className="aspect-[4/3] w-full bg-emerald-50" />
            <div className="p-4 flex flex-col flex-1 gap-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="h-4 w-20 rounded-full bg-gray-100" />
                    <div className="h-4 w-14 rounded-full bg-gray-100" />
                </div>
                <div className="h-5 w-4/5 rounded-lg bg-gray-100" />
                <div className="h-4 w-1/2 rounded-lg bg-gray-100" />
                <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                    <div className="h-6 w-20 rounded-lg bg-emerald-100" />
                    <div className="h-4 w-12 rounded-lg bg-gray-100" />
                </div>
                <div className="h-10 w-full rounded-xl bg-gray-100" />
            </div>
        </div>
    );
}

export function ProductGridSkeleton({ count = 8, className = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" }) {
    return (
        <div className={`grid ${className} gap-5`}>
            {Array.from({ length: count }).map((_, index) => (
                <ProductCardSkeleton key={index} />
            ))}
        </div>
    );
}
