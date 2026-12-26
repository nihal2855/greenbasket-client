"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, PlusCircle, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ImageUploader from "@/components/dashboard/manager/ImageUploader";

const DEFAULT_CATEGORIES = [
    "Fresh Produce",
    "Dairy & Eggs",
    "Pantry Staples",
    "Bakery",
    "Beverages",
    "Meat & Fish",
    "Snacks",
];

export default function AddProductClient() {
    const router = useRouter();
    const { user } = useAuth();

    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [storeName, setStoreName] = useState(
        user?.assignedStore && typeof user.assignedStore === "object"
            ? user.assignedStore.name
            : ""
    );

    const [name, setName] = useState("");
    const [category, setCategory] = useState("Fresh Produce");
    const [description, setDescription] = useState("");
    const [unit, setUnit] = useState("1 kg");
    const [price, setPrice] = useState("");
    const [discountedPrice, setDiscountedPrice] = useState("");
    const [stock, setStock] = useState("10");
    const [image, setImage] = useState("");
    const [isFeatured, setIsFeatured] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;
        async function loadMeta() {
            const [storeRes, catRes] = await Promise.allSettled([
                apiFetch("/api/stores/mine"),
                apiFetch("/api/products/categories"),
            ]);
            if (!active) return;
            if (storeRes.status === "fulfilled" && storeRes.value?.store?.name) {
                setStoreName(storeRes.value.store.name);
            }
            if (catRes.status === "fulfilled" && Array.isArray(catRes.value?.categories)) {
                const merged = Array.from(
                    new Set([...DEFAULT_CATEGORIES, ...catRes.value.categories])
                ).sort((a, b) => a.localeCompare(b));
                setCategories(merged);
            }
        }
        loadMeta();
        return () => {
            active = false;
        };
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        const numericPrice = Number(price);
        const numericDiscount = discountedPrice.trim() ? Number(discountedPrice) : 0;
        const numericStock = Number(stock);

        if (!name.trim() || !description.trim() || !category.trim() || !unit.trim()) {
            toast.error("Please fill in all required product details.");
            return;
        }
        if (!image.trim()) {
            toast.error("Please upload a product image or provide an image URL.");
            return;
        }
        if (Number.isNaN(numericPrice) || numericPrice <= 0) {
            toast.error("Product price must be greater than zero.");
            return;
        }
        if (
            Number.isNaN(numericDiscount) ||
            numericDiscount < 0 ||
            (numericDiscount > 0 && numericDiscount >= numericPrice)
        ) {
            toast.error("Discounted price must be lower than the regular price.");
            return;
        }
        if (Number.isNaN(numericStock) || numericStock < 0) {
            toast.error("Available stock quantity cannot be negative.");
            return;
        }

        setSubmitting(true);
        try {
            const data = await apiFetch("/api/products", {
                method: "POST",
                body: {
                    name: name.trim(),
                    category,
                    description: description.trim(),
                    unit: unit.trim(),
                    price: numericPrice,
                    discountedPrice: numericDiscount,
                    stock: numericStock,
                    image: image.trim(),
                    isFeatured,
                },
            });
            toast.success(data?.message || "Product added successfully!");
            setName("");
            setDescription("");
            setPrice("");
            setDiscountedPrice("");
            setStock("10");
            setImage("");
            setIsFeatured(false);
            router.push("/dashboard/manager/store");
        } catch (err) {
            toast.error(err.message || "Failed to add product.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="max-w-4xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        Add Products
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Publish a new grocery listing to your assigned store inventory.
                    </p>
                </div>
                <Link href="/dashboard/manager/store" className="gb-btn-outline text-sm">
                    <ArrowLeft className="h-4 w-4" />
                    Back to My Store
                </Link>
            </div>

            <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#dcece0] bg-white p-6 sm:p-8 shadow-xs space-y-6"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label htmlFor="add-store" className="text-sm font-semibold text-[#111827]">
                            Store Name
                        </label>
                        <div className="relative">
                            <Store className="h-4 w-4 text-[#15803d] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                id="add-store"
                                type="text"
                                disabled
                                value={storeName || "Assigned Store"}
                                className="w-full rounded-xl border border-[#dcece0] bg-[#f4fbf6] pl-10 pr-4 py-2.5 text-sm font-semibold text-[#15803d] cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="add-category" className="text-sm font-semibold text-[#111827]">
                            Grocery Category
                        </label>
                        <select
                            id="add-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                        >
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="add-name" className="text-sm font-semibold text-[#111827]">
                        Product Name
                    </label>
                    <input
                        id="add-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Fresh Green Capsicum"
                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                    />
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="add-description" className="text-sm font-semibold text-[#111827]">
                        Product Description
                    </label>
                    <textarea
                        id="add-description"
                        rows={4}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe freshness, origin, weight details, and cooking uses..."
                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white resize-none"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                        <label htmlFor="add-unit" className="text-sm font-semibold text-[#111827]">
                            Unit
                        </label>
                        <input
                            id="add-unit"
                            type="text"
                            required
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            placeholder="1 kg, 500 g, 1 L"
                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="add-price" className="text-sm font-semibold text-[#111827]">
                            Regular Price (৳)
                        </label>
                        <input
                            id="add-price"
                            type="number"
                            min="1"
                            step="any"
                            required
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="120"
                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="add-discount" className="text-sm font-semibold text-[#111827]">
                            Discounted Price (৳)
                        </label>
                        <input
                            id="add-discount"
                            type="number"
                            min="0"
                            step="any"
                            value={discountedPrice}
                            onChange={(e) => setDiscountedPrice(e.target.value)}
                            placeholder="Optional"
                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="add-stock" className="text-sm font-semibold text-[#111827]">
                            Stock Quantity
                        </label>
                        <input
                            id="add-stock"
                            type="number"
                            min="0"
                            required
                            value={stock}
                            onChange={(e) => setStock(e.target.value)}
                            placeholder="25"
                            className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                        />
                    </div>
                </div>

                <ImageUploader value={image} onChange={setImage} label="Product Image" />

                <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="h-4 w-4 accent-[#15803d]"
                    />
                    <span>Display in Featured Products section on the Home page</span>
                </label>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <Link href="/dashboard/manager/store" className="gb-btn-outline text-sm px-5 py-2.5">
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="gb-btn-primary text-sm px-6 py-2.5 cursor-pointer"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Saving Product...</span>
                            </>
                        ) : (
                            <>
                                <PlusCircle className="h-4 w-4" />
                                <span>Add Product</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
