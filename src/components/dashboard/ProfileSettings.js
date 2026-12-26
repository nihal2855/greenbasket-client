"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
    ImageIcon,
    Loader2,
    Mail,
    MapPin,
    Phone,
    Save,
    ShieldCheck,
    Store,
    User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ProfileSettings({ heading = "Profile Management", subtitle }) {
    const { user, updateProfile } = useAuth();

    const [name, setName] = useState("");
    const [photoURL, setPhotoURL] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [saving, setSaving] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        if (!user) return;
        setName(user.name || "");
        setPhotoURL(user.photoURL || "");
        setPhone(user.phone || "");
        setAddress(user.address || "");
        setImgFailed(false);
    }, [user]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!name.trim()) {
            toast.error("Name cannot be empty");
            return;
        }

        setSaving(true);
        try {
            const data = await updateProfile({
                name: name.trim(),
                photoURL: photoURL.trim(),
                phone: phone.trim(),
                address: address.trim(),
            });
            toast.success(data?.message || "Profile updated successfully");
        } catch (err) {
            toast.error(err.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    }

    const roleLabel =
        user?.role === "admin"
            ? "Administrator"
            : user?.role === "manager"
                ? "Store Manager"
                : "Customer";

    const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";
    const storeObj =
        user?.assignedStore && typeof user.assignedStore === "object"
            ? user.assignedStore
            : null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                    {heading}
                </h1>
                <p className="text-sm text-[#4b5563] mt-1">
                    {subtitle || "View and update your personal details and contact information."}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 rounded-2xl border border-[#dcece0] bg-white p-6 space-y-5 shadow-xs">
                    <div className="flex flex-col items-center text-center gap-3">
                        {photoURL.trim() && !imgFailed ? (
                            <img
                                src={photoURL.trim()}
                                alt={name || user?.name || "Profile"}
                                onError={() => setImgFailed(true)}
                                className="h-24 w-24 rounded-full object-cover border-2 border-[#dcece0]"
                            />
                        ) : (
                            <div className="h-24 w-24 rounded-full bg-[#15803d] text-white text-3xl font-extrabold flex items-center justify-center">
                                {initial}
                            </div>
                        )}

                        <div className="space-y-1">
                            <h2 className="text-lg font-extrabold text-[#111827]">{user?.name}</h2>
                            <p className="text-xs text-[#4b5563]">{user?.email}</p>
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#f4fbf6] border border-[#dcece0] px-3 py-0.5 text-xs font-bold text-[#15803d]">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                {roleLabel}
                            </span>
                        </div>
                    </div>

                    <div className="border-t border-[#edf4ef] pt-4 space-y-2.5 text-xs text-[#4b5563]">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">Status</span>
                            <span className="font-bold text-[#15803d]">
                                {user?.isActive === false ? "Deactivated" : "Active"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">Sign-In Method</span>
                            <span className="font-bold text-[#111827] capitalize">
                                {user?.authProvider || "local"}
                            </span>
                        </div>
                    </div>

                    {storeObj && (
                        <div className="rounded-xl bg-[#f4fbf6] border border-[#dcece0] p-4 space-y-1">
                            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#15803d]">
                                <Store className="h-3.5 w-3.5" />
                                Assigned Store
                            </p>
                            <p className="text-sm font-bold text-[#111827]">{storeObj.name}</p>
                            {storeObj.address && (
                                <p className="text-xs text-[#4b5563]">{storeObj.address}</p>
                            )}
                        </div>
                    )}
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="lg:col-span-8 rounded-2xl border border-[#dcece0] bg-white p-6 sm:p-8 shadow-xs space-y-5"
                >
                    <h2 className="text-lg font-extrabold text-[#111827]">Account Information</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="profile-name" className="text-sm font-semibold text-[#111827]">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="profile-name"
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="profile-email" className="text-sm font-semibold text-[#111827]">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="profile-email"
                                    type="email"
                                    disabled
                                    value={user?.email || ""}
                                    className="w-full rounded-xl border border-[#edf4ef] bg-gray-100 pl-10 pr-4 py-2.5 text-sm text-[#6b7280] cursor-not-allowed"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="profile-phone" className="text-sm font-semibold text-[#111827]">
                                Contact Number
                            </label>
                            <div className="relative">
                                <Phone className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="profile-phone"
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+8801XXXXXXXXX"
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="profile-photo" className="text-sm font-semibold text-[#111827]">
                                Photo URL
                            </label>
                            <div className="relative">
                                <ImageIcon className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="profile-photo"
                                    type="url"
                                    value={photoURL}
                                    onChange={(e) => {
                                        setPhotoURL(e.target.value);
                                        setImgFailed(false);
                                    }}
                                    placeholder="https://example.com/photo.jpg"
                                    className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="profile-address" className="text-sm font-semibold text-[#111827]">
                            Default Delivery / Contact Address
                        </label>
                        <div className="relative">
                            <MapPin className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-3.5" />
                            <textarea
                                id="profile-address"
                                rows={3}
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="House, road, area, city"
                                className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] focus:outline-none focus:border-[#15803d] focus:bg-white resize-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="gb-btn-primary text-sm px-6 py-2.5 cursor-pointer"
                        >
                            {saving ? (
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
    );
}
