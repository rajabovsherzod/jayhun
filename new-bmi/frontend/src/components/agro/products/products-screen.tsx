"use client";

import { useState } from "react";
import { FilterLines } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { useProductFilters } from "./hooks/use-product-filters";
import { useInfiniteProducts } from "./hooks/use-infinite-products";
import { SidebarFilters } from "./filters/sidebar-filters";
import { MobileFilterDrawer } from "./filters/mobile-filter-drawer";
import { ProductGrid } from "./product-grid";
import { ProductToolbar } from "./product-toolbar";

export const ProductsScreen = () => {
    const { filters, setFilters, clearFilters } = useProductFilters();
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [searchDraft, setSearchDraft] = useState(filters.q ?? "");

    const { data } = useInfiniteProducts(filters);
    const total = data?.pages[0]?.total ?? 0;
    const isLoading = !data;

    const submitSearch = () => setFilters({ q: searchDraft.trim() || null });

    const hasActiveFilters = !!(filters.category || filters.min_price || filters.max_price || filters.q);

    return (
        <div className="flex flex-1 max-w-[1280px] mx-auto w-full px-16 py-8 gap-12">

            {/* Desktop sidebar */}
            <SidebarFilters
                filters={filters}
                onFilterChange={setFilters}
                onClear={clearFilters}
            />

            {/* Main content */}
            <main className="min-w-0 flex-1">

                {/* Mobile: filter button */}
                <div className="mb-5 flex lg:hidden">
                    <button
                        onClick={() => setDrawerOpen(true)}
                        className={cx(
                            "flex items-center gap-2 rounded-xl border px-4 py-2 text-[13px] font-semibold transition-colors",
                            hasActiveFilters
                                ? "border-[#325f3f]/30 bg-[#325f3f]/8 text-[#325f3f]"
                                : "border-[#c1c9bf]/30 bg-white text-secondary",
                        )}
                    >
                        <FilterLines data-icon className="size-4" />
                        Filtrlar
                    </button>
                </div>

                {/* Toolbar: count (left) + search + view toggle (right) */}
                <ProductToolbar
                    total={total}
                    isLoading={isLoading}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    searchValue={searchDraft}
                    onSearchChange={setSearchDraft}
                    onSearchSubmit={submitSearch}
                />

                {/* Product grid with infinite scroll */}
                <ProductGrid filters={filters} viewMode={viewMode} />
            </main>

            {/* Mobile filter drawer */}
            <MobileFilterDrawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                filters={filters}
                onFilterChange={setFilters}
                onClear={clearFilters}
                hasActive={hasActiveFilters}
            />
        </div>
    );
};
