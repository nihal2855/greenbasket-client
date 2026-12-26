"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    PackageSearch,
    RotateCcw,
    Search,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import ProductCard from "@/components/ui/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/ProductCardSkeleton";
import EmptyState from "@/components/ui/EmptyState";

const LIMIT = 12;

function getPageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    const pages = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) pages.push("ellipsis-start");
    for (let i = start; i <= end; i += 1) {
        pages.push(i);
    }
    if (end < total - 1) pages.push("ellipsis-end");
    pages.push(total);
    return pages;
}

export default function ShopClient() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "All";
    const store = searchParams.get("store") || "";
    const minPrice = searchParams.get("minPrice") || "";
    const maxPrice = searchParams.get("maxPrice") || "";
    const inStock = searchParams.get("inStock") === "true";
    const discountOnly = searchParams.get("discountOnly") === "true";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const [searchDraft, setSearchDraft] = useState(search);
    const [minDraft, setMinDraft] = useState(minPrice);
    const [maxDraft, setMaxDraft] = useState(maxPrice);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [categories, setCategories] = useState([]);
    const [stores, setStores] = useState([]);
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: LIMIT,
        totalPages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    useEffect(() => {
        setSearchDraft(search);
    }, [search]);

    useEffect(() => {
        setMinDraft(minPrice);
        setMaxDraft(maxPrice);
    }, [minPrice, maxPrice]);

    useEffect(() => {
        let active = true;
        async function loadMeta() {
            const [catRes, storeRes] = await Promise.allSettled([
                apiFetch("/api/products/categories"),
                apiFetch("/api/stores"),
            ]);
            if (!active) return;
            if (catRes.status === "fulfilled") {
                setCategories(catRes.value?.categories || []);
            }
            if (storeRes.status === "fulfilled") {
                setStores(storeRes.value?.stores || []);
            }
        }
        loadMeta();
        return () => {
            active = false;
        };
    }, []);

    const updateParams = useCallback(
        (patch, resetPage = true) => {
            const params = new URLSearchParams(searchParams.toString());
            Object.entries(patch).forEach(([key, value]) => {
                if (
                    value === "" ||
                    value === null ||
                    value === undefined ||
                    value === false ||
                    (key === "category" && value === "All") ||
                    (key === "sort" && value === "newest")
                ) {
                    params.delete(key);
                } else {
                    params.set(key, String(value));
                }
            });
            if (resetPage) {
                params.delete("page");
            }
            const query = params.toString();
            router.replace(query ? `/shop?${query}` : "/shop", { scroll: false });
        },
        [router, searchParams]
    );

    useEffect(() => {
        let active = true;

        async function fetchProducts() {
            setLoading(true);
            setErrorMsg("");

            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (category && category !== "All") params.set("category", category);
            if (store) params.set("store", store);
            if (minPrice) params.set("minPrice", minPrice);
            if (maxPrice) params.set("maxPrice", maxPrice);
            if (inStock) params.set("inStock", "true");
            if (discountOnly) params.set("discountOnly", "true");
            if (sort) params.set("sort", sort);
            params.set("page", String(page));
            params.set("limit", String(LIMIT));

            try {
                const data = await apiFetch(`/api/products?${params.toString()}`);
                if (!active) return;
                setProducts(Array.isArray(data?.items) ? data.items : []);
                setPagination(
                    data?.pagination || {
                        total: 0,
                        page: 1,
                        limit: LIMIT,
                        totalPages: 1,
                    }
                );
            } catch (err) {
                if (!active) return;
                setErrorMsg(err.message || "Failed to load grocery products.");
                setProducts([]);
            } finally {
                if (active) setLoading(false);
            }
        }

        fetchProducts();
        return () => {
            active = false;
        };
    }, [search, category, store, minPrice, maxPrice, inStock, discountOnly, sort, page, reloadTick]);

    function handleSearchSubmit(event) {
        event.preventDefault();
        updateParams({ search: searchDraft.trim() });
    }

    function handlePriceApply(event) {
        event.preventDefault();
        updateParams({
            minPrice: minDraft.trim(),
            maxPrice: maxDraft.trim(),
        });
        setMobileFiltersOpen(false);
    }

    function handleResetAll() {
        setSearchDraft("");
        setMinDraft("");
        setMaxDraft("");
        setMobileFiltersOpen(false);
        router.replace("/shop", { scroll: false });
    }

    function handlePageChange(nextPage) {
        if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === page) return;
        updateParams({ page: nextPage === 1 ? "" : nextPage }, false);
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }

    const activeFilterCount = [
        search,
        category !== "All" ? category : "",
        store,
        minPrice,
        maxPrice,
        inStock ? "1" : "",
        discountOnly ? "1" : "",
    ].filter(Boolean).length;

    const startItem = pagination.total === 0 ? 0 : (page - 1) * LIMIT + 1;
    const endItem = Math.min(pagination.total, page * LIMIT);
    const pageNumbers = getPageNumbers(page, pagination.totalPages);

    const filterSidebarContent = (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#111827]">
                    Filters
                </h2>
                {activeFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={handleResetAll}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#15803d] hover:underline cursor-pointer"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                    </button>
                )}
            </div>

            <div className="space-y-2">
                <label htmlFor="filter-category" className="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
                    Category
                </label>
                <select
                    id="filter-category"
                    value={category}
                    onChange={(e) => {
                        updateParams({ category: e.target.value });
                        setMobileFiltersOpen(false);
                    }}
                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <label htmlFor="filter-store" className="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
                    Store
                </label>
                <select
                    id="filter-store"
                    value={store}
                    onChange={(e) => {
                        updateParams({ store: e.target.value });
                        setMobileFiltersOpen(false);
                    }}
                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm font-medium text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                >
                    <option value="">All Stores</option>
                    {stores.map((s) => (
                        <option key={s._id} value={s._id}>
                            {s.name}
                        </option>
                    ))}
                </select>
            </div>

            <form onSubmit={handlePriceApply} className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
                    Price Range (BDT)
                </p>
                <div className="grid grid-cols-2 gap-2">
                    <input
                        type="number"
                        min="0"
                        value={minDraft}
                        onChange={(e) => setMinDraft(e.target.value)}
                        placeholder="Min ৳"
                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                    />
                    <input
                        type="number"
                        min="0"
                        value={maxDraft}
                        onChange={(e) => setMaxDraft(e.target.value)}
                        placeholder="Max ৳"
                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                    />
                </div>
                <button type="submit" className="gb-btn-outline w-full py-2 text-xs cursor-pointer">
                    Apply Price
                </button>
            </form>

            <div className="space-y-3 pt-2 border-t border-[#edf4ef]">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4b5563]">
                    Availability & Offers
                </p>
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={inStock}
                        onChange={(e) => updateParams({ inStock: e.target.checked })}
                        className="h-4 w-4 rounded border-[#dcece0] accent-[#15803d]"
                    />
                    <span>In Stock Only</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={discountOnly}
                        onChange={(e) => updateParams({ discountOnly: e.target.checked })}
                        className="h-4 w-4 rounded border-[#dcece0] accent-[#15803d]"
                    />
                    <span>Discounted Items Only</span>
                </label>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="rounded-3xl bg-[#f4fbf6] border border-[#dcece0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex items-center rounded-full border border-[#dcece0] bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#15803d]">
                        GreenBasket Marketplace
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
                        Shop Fresh Groceries
                    </h1>
                    <p className="text-sm sm:text-base text-[#4b5563]">
                        Search across trusted local stores, filter by category, price, or active discounts, and inspect every product before adding to cart.
                    </p>
                </div>

                <form onSubmit={handleSearchSubmit} className="w-full lg:w-[400px] flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchDraft}
                            onChange={(e) => setSearchDraft(e.target.value)}
                            placeholder="Search tomatoes, rice, milk..."
                            className="w-full rounded-xl border border-[#dcece0] bg-white pl-10 pr-9 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d]"
                        />
                        {searchDraft && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => {
                                    setSearchDraft("");
                                    updateParams({ search: "" });
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#111827] cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    <button type="submit" className="gb-btn-primary py-2.5 px-4 text-sm shrink-0 cursor-pointer">
                        Search
                    </button>
                </form>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => updateParams({ category: "All" })}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${category === "All"
                            ? "bg-[#15803d] text-white border-[#15803d]"
                            : "bg-white text-[#374151] border-[#dcece0] hover:border-[#15803d] hover:text-[#15803d]"
                        }`}
                >
                    All
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => updateParams({ category: cat })}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${category === cat
                                ? "bg-[#15803d] text-white border-[#15803d]"
                                : "bg-white text-[#374151] border-[#dcece0] hover:border-[#15803d] hover:text-[#15803d]"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <aside className="hidden lg:block lg:col-span-3 sticky top-20 rounded-2xl border border-[#dcece0] bg-white p-5">
                    {filterSidebarContent}
                </aside>

                <div className="lg:col-span-9 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcece0] bg-white px-4 py-3">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                                className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#dcece0] bg-[#f4fbf6] px-3 py-1.5 text-xs font-bold text-[#15803d] cursor-pointer"
                            >
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                            </button>
                            <p className="text-sm text-[#4b5563]">
                                {loading
                                    ? "Loading products..."
                                    : pagination.total > 0
                                        ? `Showing ${startItem}-${endItem} of ${pagination.total} products`
                                        : "0 products found"}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-products" className="text-xs font-semibold text-[#4b5563] hidden sm:inline">
                                Sort by:
                            </label>
                            <select
                                id="sort-products"
                                value={sort}
                                onChange={(e) => updateParams({ sort: e.target.value })}
                                className="rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#111827] focus:outline-none focus:border-[#15803d]"
                            >
                                <option value="newest">Newest Arrivals</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                                <option value="discount">Biggest Discount</option>
                            </select>
                        </div>
                    </div>

                    {mobileFiltersOpen && (
                        <div className="lg:hidden rounded-2xl border border-[#dcece0] bg-white p-5">
                            {filterSidebarContent}
                        </div>
                    )}

                    {loading ? (
                        <ProductGridSkeleton
                            count={6}
                            className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                        />
                    ) : errorMsg ? (
                        <EmptyState
                            icon={AlertCircle}
                            title="Unable to load products"
                            description={errorMsg}
                            actionLabel="Retry"
                            onAction={() => setReloadTick((prev) => prev + 1)}
                        />
                    ) : products.length === 0 ? (
                        <EmptyState
                            icon={PackageSearch}
                            title={activeFilterCount > 0 ? "No matching products found" : "No products available"}
                            description={
                                activeFilterCount > 0
                                    ? "Try clearing some filters or searching with a different grocery keyword."
                                    : "Stores have not published active grocery listings yet. Check back soon."
                            }
                            actionLabel={activeFilterCount > 0 ? "Clear All Filters" : undefined}
                            onAction={activeFilterCount > 0 ? handleResetAll : undefined}
                        />
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                        showAddToCart={false}
                                        showViewDetails={true}
                                    />
                                ))}
                            </div>

                            {pagination.totalPages > 1 && (
                                <nav
                                    aria-label="Shop Pagination"
                                    className="pt-4 flex flex-wrap items-center justify-center gap-2"
                                >
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() => handlePageChange(page - 1)}
                                        className="gb-btn-outline py-2 px-3 text-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        <span className="hidden sm:inline">Previous</span>
                                    </button>

                                    {pageNumbers.map((item) =>
                                        typeof item === "string" ? (
                                            <span key={item} className="px-2 text-sm font-bold text-[#6b7280]">
                                                ...
                                            </span>
                                        ) : (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => handlePageChange(item)}
                                                aria-current={item === page ? "page" : undefined}
                                                className={`h-10 min-w-[40px] rounded-xl px-3 text-sm font-bold border transition-colors cursor-pointer ${item === page
                                                        ? "bg-[#15803d] text-white border-[#15803d]"
                                                        : "bg-white text-[#111827] border-[#dcece0] hover:border-[#15803d] hover:text-[#15803d]"
                                                    }`}
                                            >
                                                {item}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        disabled={page >= pagination.totalPages}
                                        onClick={() => handlePageChange(page + 1)}
                                        className="gb-btn-outline py-2 px-3 text-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <span className="hidden sm:inline">Next</span>
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </nav>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
