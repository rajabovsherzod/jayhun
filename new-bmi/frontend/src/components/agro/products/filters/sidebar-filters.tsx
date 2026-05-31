"use client";

import { CategoryFilter } from "./category-filter";
import { PriceRangeSlider } from "./price-range-slider";
import type { ProductFilters } from "../hooks/use-product-filters";

interface SidebarFiltersProps {
    filters: ProductFilters;
    onFilterChange: (updates: Partial<Record<string, string | null>>) => void;
    onClear: () => void;
}

export const SidebarFilters = ({
    filters,
    onFilterChange,
    onClear,
}: SidebarFiltersProps) => (
    <aside className="hidden w-64 shrink-0 lg:block">
        <div
            className="sticky top-28 h-[calc(100vh-8rem)] overflow-y-auto border-r border-[#c1c9bf]/30 pr-4 scrollbar-hide"
        >
            {/* Title */}
            <h2 className="mb-6 font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-[#325f3f]">
                Filtrlar
            </h2>

            {/* Category */}
            <div className="mb-8">
                <h3 className="mb-3 text-[13px] font-semibold tracking-wide text-on-surface">
                    Kategoriyalar
                </h3>
                <CategoryFilter
                    selected={filters.category}
                    onChange={(slug) => onFilterChange({ category: slug ?? null })}
                />
            </div>

            <hr className="my-6 border-t border-[#E8F0E9]" />

            {/* Price range */}
            <div className="mb-8">
                <h3 className="mb-3 text-[13px] font-semibold tracking-wide text-on-surface">
                    Narx (UZS)
                </h3>
                <PriceRangeSlider
                    minPrice={filters.min_price}
                    maxPrice={filters.max_price}
                    onChange={(min, max) =>
                        onFilterChange({ min_price: min || null, max_price: max || null })
                    }
                />
            </div>

            <hr className="my-6 border-t border-[#E8F0E9]" />

            {/* Single clear button */}
            <button
                onClick={onClear}
                className="mt-4 w-full rounded-2xl bg-[#e5e2e1] py-3 text-[13px] font-semibold text-secondary transition-colors hover:bg-[#dcd9d9]"
            >
                Filtrlarni tozalash
            </button>
        </div>
    </aside>
);
