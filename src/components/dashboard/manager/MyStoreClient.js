"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
    AlertCircle,
    Edit3,
    Loader2,
    MapPin,
    Package,
    PlusCircle,
    Save,
    Store,
    Trash2,
    X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ImageUploader from "@/components/dashboard/manager/ImageUploader";
import EmptyState from "@/components/ui/EmptyState";

const DEFAULT_CATEGORIES = [
    "Fresh Produce",
    "Dairy & Eggs",
    "Pantry Staples",
    "Bakery",
    "Beverages",
    "Meat & Fish",
    "Snacks",
];

function formatPrice(value) {
    return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

export default function MyStoreClient() {
    const { refreshUser } = useAuth();
    const [store, setStore] = useState(null);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [reloadTick, setReloadTick] = useState(0);

    const [storeModalOpen, setStoreModalOpen] = useState(false);
    const [storeForm, setStoreForm] = useState({
        name: "",
        description: "",
        address: "",
        logo: "",
    });
    const [savingStore, setSavingStore] = useState(false);

    const [editingProduct, setEditingProduct] = useState(null);
    const [editForm, setEditForm] = useState({
        name: "",
        description: "",
        category: "Fresh Produce",
        unit: "",
        price: "",
        discountedPrice: "",
        stock: "",
        image: "",
        isFeatured: false,
    });
    const [savingProduct, setSavingProduct] = useState(false);

    const [confirmDeleteId, setConfirmDeleteId] = useState("");
    const [deletingId, setDeletingId] = useState("");

    useEffect(() => {
        let active = true;
        async function loadStoreData() {
            setLoading(true);
            setErrorMsg("");

            const [storeRes, prodRes, catRes] = await Promise.allSettled([
                apiFetch("/api/stores/mine"),
                apiFetch("/api/products/manager/mine"),
                apiFetch("/api/products/categories"),
            ]);

            if (!active) return;

            if (storeRes.status === "fulfilled") {
                setStore(storeRes.value?.store || null);
            }
            if (prodRes.status === "fulfilled") {
                setProducts(Array.isArray(prodRes.value?.items) ? prodRes.value.items : []);
            } else {
                setErrorMsg(prodRes.reason?.message || "Failed to load your store products.");
            }
            if (catRes.status === "fulfilled" && Array.isArray(catRes.value?.categories)) {
                const merged = Array.from(
                    new Set([...DEFAULT_CATEGORIES, ...catRes.value.categories])
                ).sort((a, b) => a.localeCompare(b));
                setCategories(merged);
            }

            setLoading(false);
        }

        loadStoreData();
        return () => {
            active = false;
        };
    }, [reloadTick]);

    function openStoreEditor() {
        if (!store) return;
        setStoreForm({
            name: store.name || "",
            description: store.description || "",
            address: store.address || "",
            logo: store.logo || "",
        });
        setStoreModalOpen(true);
    }

    async function handleSaveStore(event) {
        event.preventDefault();
        if (!storeForm.name.trim()) {
            toast.error("Store name is required");
            return;
        }

        setSavingStore(true);
        try {
            const data = await apiFetch("/api/stores/mine", {
                method: "PATCH",
                body: {
                    name: storeForm.name.trim(),
                    description: storeForm.description.trim(),
                    address: storeForm.address.trim(),
                    logo: storeForm.logo.trim(),
                },
            });
            setStore(data.store);
            setStoreModalOpen(false);
            await refreshUser();
            toast.success(data?.message || "Store profile updated");
        } catch (err) {
            toast.error(err.message || "Failed to update store info");
        } finally {
            setSavingStore(false);
        }
    }

    function openProductEditor(product) {
        setEditingProduct(product);
        setEditForm({
            name: product.name || "",
            description: product.description || "",
            category: product.category || "Fresh Produce",
            unit: product.unit || "",
            price: String(product.price ?? ""),
            discountedPrice: product.discountedPrice ? String(product.discountedPrice) : "0",
            stock: String(product.stock ?? "0"),
            image: product.image || "",
            isFeatured: Boolean(product.isFeatured),
        });
    }

    async function handleSaveProduct(event) {
        event.preventDefault();
        if (!editingProduct) return;

        const priceNum = Number(editForm.price);
        const discountNum = Number(editForm.discountedPrice) || 0;
        const stockNum = Number(editForm.stock);

        if (!editForm.name.trim() || !editForm.description.trim() || !editForm.unit.trim() || !editForm.image.trim()) {
            toast.error("Please fill out all required product fields.");
            return;
        }
        if (Number.isNaN(priceNum) || priceNum <= 0) {
            toast.error("Regular price must be greater than 0.");
            return;
        }
        if (discountNum < 0 || (discountNum > 0 && discountNum >= priceNum)) {
            toast.error("Discounted price must be lower than regular price.");
            return;
        }
        if (Number.isNaN(stockNum) || stockNum < 0) {
            toast.error("Stock quantity cannot be negative.");
            return;
        }

        setSavingProduct(true);
        try {
            const data = await apiFetch(`/api/products/${editingProduct._id}`, {
                method: "PATCH",
                body: {
                    name: editForm.name.trim(),
                    description: editForm.description.trim(),
                    category: editForm.category,
                    unit: editForm.unit.trim(),
                    price: priceNum,
                    discountedPrice: discountNum,
                    stock: stockNum,
                    image: editForm.image.trim(),
                    isFeatured: editForm.isFeatured,
                },
            });
            setProducts((prev) =>
                prev.map((p) => (p._id === editingProduct._id ? data.product : p))
            );
            setEditingProduct(null);
            toast.success(data?.message || "Product updated successfully");
        } catch (err) {
            toast.error(err.message || "Failed to update product");
        } finally {
            setSavingProduct(false);
        }
    }

    async function handleDeleteProduct(productId) {
        setDeletingId(productId);
        try {
            const data = await apiFetch(`/api/products/${productId}`, {
                method: "DELETE",
            });
            setProducts((prev) => prev.filter((p) => p._id !== productId));
            setConfirmDeleteId("");
            toast.success(data?.message || "Product deleted successfully");
        } catch (err) {
            toast.error(err.message || "Failed to delete product");
        } finally {
            setDeletingId("");
        }
    }

    if (loading) {
        return (
            <div className="space-y-5 animate-pulse">
                <div className="h-28 rounded-2xl bg-white border border-[#dcece0]" />
                <div className="h-72 rounded-2xl bg-white border border-[#dcece0]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                        My Store
                    </h1>
                    <p className="text-sm text-[#4b5563] mt-1">
                        Manage products, pricing, stock levels, and store details exclusively for your assigned store.
                    </p>
                </div>
                <Link href="/dashboard/manager/add-product" className="gb-btn-primary text-sm">
                    <PlusCircle className="h-4 w-4" />
                    Add New Product
                </Link>
            </div>

            {store && (
                <div className="rounded-2xl border border-[#dcece0] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5 shadow-xs">
                    <div className="h-16 w-16 rounded-2xl overflow-hidden bg-[#15803d] text-white flex items-center justify-center shrink-0">
                        {store.logo ? (
                            <img src={store.logo} alt={store.name} className="h-full w-full object-cover" />
                        ) : (
                            <Store className="h-7 w-7" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-extrabold text-[#111827]">{store.name}</h2>
                            <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${store.isActive
                                        ? "bg-emerald-50 text-[#15803d] border-[#dcece0]"
                                        : "bg-red-50 text-red-600 border-red-200"
                                    }`}
                            >
                                {store.isActive ? "Active Store" : "Inactive"}
                            </span>
                        </div>
                        <p className="text-sm text-[#4b5563]">{store.description}</p>
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803d]">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>{store.address}</span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openStoreEditor}
                        className="gb-btn-outline text-xs sm:text-sm shrink-0 cursor-pointer"
                    >
                        <Edit3 className="h-4 w-4" />
                        Edit Store Info
                    </button>
                </div>
            )}

            {errorMsg ? (
                <EmptyState
                    icon={AlertCircle}
                    title="Could not load store products"
                    description={errorMsg}
                    actionLabel="Retry"
                    onAction={() => setReloadTick((prev) => prev + 1)}
                />
            ) : products.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No products in your store yet"
                    description="Add your first grocery product to start receiving customer orders."
                    actionLabel="Add Product"
                    actionHref="/dashboard/manager/add-product"
                />
            ) : (
                <div className="rounded-2xl border border-[#dcece0] bg-white shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[780px]">
                            <thead>
                                <tr className="border-b border-[#dcece0] bg-[#f4fbf6] text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                                    <th className="py-3.5 px-4">Product</th>
                                    <th className="py-3.5 px-4">Category</th>
                                    <th className="py-3.5 px-4">Unit</th>
                                    <th className="py-3.5 px-4">Price</th>
                                    <th className="py-3.5 px-4">Stock</th>
                                    <th className="py-3.5 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#edf4ef] text-sm">
                                {products.map((product) => {
                                    const hasDiscount =
                                        Number(product.discountedPrice) > 0 &&
                                        Number(product.discountedPrice) < Number(product.price);
                                    const stock = Number(product.stock || 0);
                                    const isConfirming = confirmDeleteId === product._id;
                                    const isDeleting = deletingId === product._id;

                                    return (
                                        <tr key={product._id} className="hover:bg-[#f8faf8]">
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="h-12 w-12 rounded-xl object-cover border border-[#edf4ef] bg-[#f4fbf6] shrink-0"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#111827] truncate max-w-[220px]">
                                                            {product.name}
                                                        </p>
                                                        {product.isFeatured && (
                                                            <span className="inline-flex rounded-full bg-emerald-50 border border-[#dcece0] px-2 py-0.5 text-[10px] font-bold text-[#15803d] mt-0.5">
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 text-[#374151] whitespace-nowrap">
                                                {product.category}
                                            </td>
                                            <td className="py-3.5 px-4 text-[#4b5563] whitespace-nowrap">
                                                {product.unit}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="font-extrabold text-[#111827]">
                                                        {formatPrice(hasDiscount ? product.discountedPrice : product.price)}
                                                    </span>
                                                    {hasDiscount && (
                                                        <span className="text-xs text-[#6b7280] line-through">
                                                            {formatPrice(product.price)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${stock <= 0
                                                            ? "bg-red-50 text-red-700 border-red-200"
                                                            : stock <= 10
                                                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                : "bg-emerald-50 text-[#15803d] border-[#dcece0]"
                                                        }`}
                                                >
                                                    {stock <= 0 ? "Out of Stock" : `${stock} in stock`}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    {isConfirming ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={isDeleting}
                                                                onClick={() => handleDeleteProduct(product._id)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-red-600 text-white px-2.5 py-1.5 text-xs font-bold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                                                            >
                                                                {isDeleting ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    "Confirm"
                                                                )}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={isDeleting}
                                                                onClick={() => setConfirmDeleteId("")}
                                                                className="rounded-lg border border-[#dcece0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#374151] cursor-pointer"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => openProductEditor(product)}
                                                                className="inline-flex items-center gap-1 rounded-lg border border-[#dcece0] bg-white px-3 py-1.5 text-xs font-bold text-[#15803d] hover:bg-[#f4fbf6] cursor-pointer"
                                                            >
                                                                <Edit3 className="h-3.5 w-3.5" />
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setConfirmDeleteId(product._id)}
                                                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 cursor-pointer"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                                Delete
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {storeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white border border-[#dcece0] shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#edf4ef]">
                            <h2 className="text-lg font-extrabold text-[#111827]">Edit Store Details</h2>
                            <button
                                type="button"
                                onClick={() => setStoreModalOpen(false)}
                                className="h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveStore} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-[#111827]">Store Name</label>
                                <input
                                    type="text"
                                    required
                                    value={storeForm.name}
                                    onChange={(e) => setStoreForm((prev) => ({ ...prev, name: e.target.value }))}
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-[#111827]">Store Address</label>
                                <input
                                    type="text"
                                    value={storeForm.address}
                                    onChange={(e) => setStoreForm((prev) => ({ ...prev, address: e.target.value }))}
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-[#111827]">Description</label>
                                <textarea
                                    rows={3}
                                    value={storeForm.description}
                                    onChange={(e) =>
                                        setStoreForm((prev) => ({ ...prev, description: e.target.value }))
                                    }
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white resize-none"
                                />
                            </div>
                            <ImageUploader
                                label="Store Logo"
                                value={storeForm.logo}
                                onChange={(val) => setStoreForm((prev) => ({ ...prev, logo: val }))}
                            />
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStoreModalOpen(false)}
                                    className="gb-btn-outline text-sm py-2 px-4 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingStore}
                                    className="gb-btn-primary text-sm py-2 px-5 cursor-pointer"
                                >
                                    {savingStore ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}
                                    Save Store
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {editingProduct && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl my-8 rounded-3xl bg-white border border-[#dcece0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#edf4ef] shrink-0">
                            <h2 className="text-lg font-extrabold text-[#111827]">Edit Product</h2>
                            <button
                                type="button"
                                onClick={() => setEditingProduct(null)}
                                className="h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveProduct} className="p-6 space-y-4 overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Product Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.name}
                                        onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Category</label>
                                    <select
                                        value={editForm.category}
                                        onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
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
                                <label className="text-sm font-semibold text-[#111827]">Description</label>
                                <textarea
                                    rows={3}
                                    required
                                    value={editForm.description}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({ ...prev, description: e.target.value }))
                                    }
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Unit</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.unit}
                                        onChange={(e) => setEditForm((prev) => ({ ...prev, unit: e.target.value }))}
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Price (৳)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="any"
                                        required
                                        value={editForm.price}
                                        onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Discount (৳)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={editForm.discountedPrice}
                                        onChange={(e) =>
                                            setEditForm((prev) => ({ ...prev, discountedPrice: e.target.value }))
                                        }
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-[#111827]">Stock</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={editForm.stock}
                                        onChange={(e) => setEditForm((prev) => ({ ...prev, stock: e.target.value }))}
                                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                    />
                                </div>
                            </div>

                            <ImageUploader
                                value={editForm.image}
                                onChange={(val) => setEditForm((prev) => ({ ...prev, image: val }))}
                            />

                            <label className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={editForm.isFeatured}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
                                    }
                                    className="h-4 w-4 accent-[#15803d]"
                                />
                                <span>Feature this product on the homepage</span>
                            </label>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingProduct(null)}
                                    className="gb-btn-outline text-sm py-2.5 px-4 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingProduct}
                                    className="gb-btn-primary text-sm py-2.5 px-6 cursor-pointer"
                                >
                                    {savingProduct ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
