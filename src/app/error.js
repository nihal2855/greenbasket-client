"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }) {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-white">
            <div className="max-w-md w-full text-center rounded-3xl border border-red-100 bg-red-50/50 p-8 sm:p-10 space-y-5">
                <div className="mx-auto h-12 w-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
                    <AlertTriangle className="h-6 w-6" />
                </div>
                <h1 className="text-2xl font-extrabold text-[#111827]">Something went wrong</h1>
                <p className="text-sm text-[#4b5563] leading-relaxed">
                    {error?.message || "An unexpected error occurred while loading this page."}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => reset?.()}
                        className="gb-btn-primary w-full sm:w-auto text-sm cursor-pointer"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Try Again
                    </button>
                    <Link href="/" className="gb-btn-outline w-full sm:w-auto text-sm">
                        Go Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
