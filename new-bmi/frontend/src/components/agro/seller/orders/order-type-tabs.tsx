"use client";

import { cx } from "@/utils/cx";

interface Props {
    activeType: "" | "pre_order";
    onChange: (type: "" | "pre_order") => void;
}

const TABS: { value: "" | "pre_order"; label: string }[] = [
    { value: "",          label: "Barcha buyurtmalar" },
    { value: "pre_order", label: "🌱 Oldindan buyurtmalar" },
];

export const OrderTypeTabs = ({ activeType, onChange }: Props) => (
    <div className="flex gap-1 rounded-xl bg-[#f0f7f2] p-1">
        {TABS.map((tab) => (
            <button
                key={tab.value}
                type="button"
                onClick={() => onChange(tab.value)}
                className={cx(
                    "flex-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-all",
                    activeType === tab.value
                        ? "bg-white text-[#325f3f] shadow-sm"
                        : "text-[#4a6858] hover:text-[#325f3f]",
                )}
            >
                {tab.label}
            </button>
        ))}
    </div>
);
