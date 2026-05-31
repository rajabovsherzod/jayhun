"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/base/input/input";

interface PriceRangeFilterProps {
    minPrice?: string;
    maxPrice?: string;
    onChange: (min: string, max: string) => void;
}

export const PriceRangeFilter = ({ minPrice, maxPrice, onChange }: PriceRangeFilterProps) => {
    const [localMin, setLocalMin] = useState(minPrice ?? "");
    const [localMax, setLocalMax] = useState(maxPrice ?? "");

    useEffect(() => { setLocalMin(minPrice ?? ""); }, [minPrice]);
    useEffect(() => { setLocalMax(maxPrice ?? ""); }, [maxPrice]);

    const apply = () => onChange(localMin, localMax);

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <Input
                    placeholder="Min"
                    value={localMin}
                    onChange={setLocalMin}
                    onKeyDown={(e) => e.key === "Enter" && apply()}
                    size="sm"
                />
                <span className="shrink-0 text-[12px] text-tertiary">—</span>
                <Input
                    placeholder="Max"
                    value={localMax}
                    onChange={setLocalMax}
                    onKeyDown={(e) => e.key === "Enter" && apply()}
                    size="sm"
                />
            </div>
            <p className="text-[11px] text-tertiary">so'm birligida</p>
            <button
                onClick={apply}
                className="w-full rounded-xl bg-[#325f3f]/8 py-2 text-[13px] font-semibold text-[#325f3f] transition-colors hover:bg-[#325f3f] hover:text-white"
            >
                Qo'llash
            </button>
        </div>
    );
};
