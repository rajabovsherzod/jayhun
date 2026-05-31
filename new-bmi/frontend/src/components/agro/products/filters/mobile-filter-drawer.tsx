"use client";

import { useEffect } from "react";
import { cx } from "@/utils/cx";
import { CategoryFilter } from "./category-filter";
import { PriceRangeSlider } from "./price-range-slider";
import type { ProductFilters } from "../hooks/use-product-filters";

interface MobileFilterDrawerProps {
    open: boolean;
    onClose: () => void;
    filters: ProductFilters;
    onFilterChange: (updates: Partial<Record<string, string | null>>) => void;
    onClear: () => void;
    hasActive: boolean;
}

export const MobileFilterDrawer = ({
    open,
    onClose,
    filters,
    onFilterChange,
    onClear,
    hasActive,
}: MobileFilterDrawerProps) => {
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [open]);

    return (
        <>
            <div
                onClick={onClose}
                className={cx(
                    "fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden",
                    open ? "opacity-100" : "pointer-events-none opacity-0",
                )}
            />

            <div
                className={cx(
                    "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white transition-transform duration-300 lg:hidden",
                    open ? "translate-x-0" : "-translate-x-full",
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#c1c9bf]/20 px-5 py-4">
                    <span className="font-[family-name:var(--font-montserrat)] text-[15px] font-bold text-[#325f3f]">
                        Filtrlar
                    </span>
                    <button
                        onClick={onClose}
                        className="flex size-8 items-center justify-center rounded-lg hover:bg-[#f0eded]"
                    >
                        <span className="material-symbols-outlined text-[20px] text-secondary">close</span>
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                    <section>
                        <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-tertiary">
                            Kategoriyalar
                        </p>
                        <CategoryFilter
                            selected={filters.category}
                            onChange={(slug) => onFilterChange({ category: slug ?? null })}
                        />
                    </section>

                    <hr className="border-[#e8f0e9]" />

                    <section>
                        <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-tertiary">
                            Narx (UZS)
                        </p>
                        <PriceRangeSlider
                            minPrice={filters.min_price}
                            maxPrice={filters.max_price}
                            onChange={(min, max) =>
                                onFilterChange({ min_price: min || null, max_price: max || null })
                            }
                        />
                    </section>
                </div>

                {/* Footer */}
                <div className="flex gap-3 border-t border-[#c1c9bf]/20 px-5 py-4">
                    {hasActive && (
                        <button
                            onClick={() => { onClear(); onClose(); }}
                            className="flex-1 rounded-xl border border-[#c1c9bf]/40 py-2.5 text-[13px] font-semibold text-secondary"
                        >
                            Tozalash
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-xl bg-[#325f3f] py-2.5 text-[13px] font-semibold text-white"
                    >
                        Ko'rsatish
                    </button>
                </div>
            </div>
        </>
    );
};
