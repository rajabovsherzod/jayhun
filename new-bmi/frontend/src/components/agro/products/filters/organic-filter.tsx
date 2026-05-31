"use client";

import { cx } from "@/utils/cx";

interface OrganicFilterProps {
    checked: boolean;
    onChange: (value: boolean) => void;
}

export const OrganicFilter = ({ checked, onChange }: OrganicFilterProps) => (
    <button
        onClick={() => onChange(!checked)}
        className={cx(
            "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] font-medium transition-all",
            checked
                ? "border-[#325f3f]/30 bg-[#325f3f]/8 text-[#325f3f]"
                : "border-[#c1c9bf]/30 bg-white text-secondary hover:border-[#325f3f]/20 hover:bg-[#325f3f]/4",
        )}
    >
        <span
            className={cx(
                "material-symbols-outlined icon-fill text-[18px]",
                checked ? "text-[#325f3f]" : "text-[#c1c9bf]",
            )}
        >
            eco
        </span>
        Faqat Organik
        <span
            className={cx(
                "ml-auto flex size-4 items-center justify-center rounded transition-colors",
                checked ? "bg-[#325f3f] text-white" : "border border-[#c1c9bf]/50",
            )}
        >
            {checked && (
                <span className="material-symbols-outlined text-[12px]">check</span>
            )}
        </span>
    </button>
);
