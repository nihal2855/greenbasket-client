"use client";

import { motion } from "framer-motion";

export default function SectionHeading({
    eyebrow,
    title,
    subtitle,
    align = "left",
    action = null,
}) {
    const isCentered = align === "center";

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className={`flex flex-col gap-3 mb-8 ${isCentered
                    ? "items-center text-center"
                    : "sm:flex-row sm:items-end sm:justify-between"
                }`}
        >
            <div className={isCentered ? "max-w-2xl" : "max-w-2xl"}>
                {eyebrow && (
                    <span className="inline-flex items-center rounded-full border border-[#dcece0] bg-[#f4fbf6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#15803d] mb-2.5">
                        {eyebrow}
                    </span>
                )}
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
                    {title}
                </h2>
                {subtitle && (
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#4b5563]">
                        {subtitle}
                    </p>
                )}
            </div>
            {action && !isCentered && <div className="shrink-0">{action}</div>}
        </motion.div>
    );
}
