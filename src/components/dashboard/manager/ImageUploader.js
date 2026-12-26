"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImageIcon, Link2, Loader2, Upload, X } from "lucide-react";

const MAX_DIMENSION = 900;
const JPEG_QUALITY = 0.78;
const MAX_DATA_URL_LENGTH = 1400000;

function compressImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read the selected image file."));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Selected file is not a valid image."));
            img.onload = () => {
                let { width, height } = img;
                if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                    if (width >= height) {
                        height = Math.round((height * MAX_DIMENSION) / width);
                        width = MAX_DIMENSION;
                    } else {
                        width = Math.round((width * MAX_DIMENSION) / height);
                        height = MAX_DIMENSION;
                    }
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
                resolve(dataUrl);
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

export default function ImageUploader({ value, onChange, label = "Product Image" }) {
    const fileInputRef = useRef(null);
    const [mode, setMode] = useState(value?.startsWith("data:") ? "upload" : "upload");
    const [processing, setProcessing] = useState(false);
    const [previewFailed, setPreviewFailed] = useState(false);

    async function handleFileSelect(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image file (PNG, JPG, WebP).");
            event.target.value = "";
            return;
        }

        setProcessing(true);
        setPreviewFailed(false);
        try {
            const compressed = await compressImageFile(file);
            if (compressed.length > MAX_DATA_URL_LENGTH) {
                toast.error("Image is too large even after compression. Try a smaller photo.");
                return;
            }
            onChange(compressed);
            toast.success("Image ready for upload");
        } catch (err) {
            toast.error(err.message || "Could not process image file.");
        } finally {
            setProcessing(false);
            event.target.value = "";
        }
    }

    function handleUrlChange(nextUrl) {
        setPreviewFailed(false);
        onChange(nextUrl);
    }

    function handleClear() {
        setPreviewFailed(false);
        onChange("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-[#111827]">{label}</label>
                <div className="inline-flex rounded-xl border border-[#dcece0] bg-[#f8faf8] p-0.5 text-xs font-bold">
                    <button
                        type="button"
                        onClick={() => setMode("upload")}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${mode === "upload" ? "bg-white text-[#15803d] shadow-xs" : "text-[#4b5563]"
                            }`}
                    >
                        <Upload className="h-3.5 w-3.5" />
                        Upload File
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("url")}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${mode === "url" ? "bg-white text-[#15803d] shadow-xs" : "text-[#4b5563]"
                            }`}
                    >
                        <Link2 className="h-3.5 w-3.5" />
                        Image URL
                    </button>
                </div>
            </div>

            {mode === "upload" ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                        }
                    }}
                    className="rounded-2xl border border-dashed border-[#b7dec2] bg-[#f4fbf6] hover:bg-[#ebf8ee] p-5 text-center transition-colors cursor-pointer"
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    {processing ? (
                        <div className="flex flex-col items-center gap-2 text-sm font-semibold text-[#15803d]">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span>Optimizing image...</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-1.5">
                            <span className="h-10 w-10 rounded-xl bg-white border border-[#dcece0] text-[#15803d] flex items-center justify-center">
                                <Upload className="h-5 w-5" />
                            </span>
                            <p className="text-sm font-bold text-[#111827]">
                                Click to upload a product photo
                            </p>
                            <p className="text-xs text-[#4b5563]">
                                PNG, JPG, or WebP (automatically optimized for fast loading)
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="relative">
                    <ImageIcon className="h-4 w-4 text-[#6b7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="url"
                        value={value?.startsWith("data:") ? "" : value || ""}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        placeholder="https://ik.imagekit.io/your-id/product.jpg"
                        className="w-full rounded-xl border border-[#dcece0] bg-[#f8faf8] pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d] focus:bg-white"
                    />
                </div>
            )}

            {value && (
                <div className="flex items-center gap-3 rounded-2xl border border-[#dcece0] bg-white p-2.5">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-[#f4fbf6] border border-[#edf4ef] shrink-0 flex items-center justify-center">
                        {!previewFailed ? (
                            <img
                                src={value}
                                alt="Product preview"
                                onError={() => setPreviewFailed(true)}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <ImageIcon className="h-6 w-6 text-[#6b7280]" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#111827]">
                            {value.startsWith("data:") ? "Uploaded photo ready" : "Linked image URL"}
                        </p>
                        <p className="text-xs text-[#4b5563] truncate">
                            {previewFailed
                                ? "Could not preview this image URL"
                                : value.startsWith("data:")
                                    ? "Compressed JPEG ready to save"
                                    : value}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label="Remove image"
                        className="h-8 w-8 rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
