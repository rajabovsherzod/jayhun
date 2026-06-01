"use client";

import { useState } from "react";
import { FilterLines } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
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
        <div className="mx-auto flex w-full max-w-[1280px] flex-1 gap-8 px-4 py-6 md:px-8 md:py-8 lg:gap-10">
            {/* Desktop sidebar */}
            <SidebarFilters
                filters={filters}
                onFilterChange={setFilters}
                onClear={clearFilters}
            />

            {/* Main content */}
            <main className="min-w-0 flex-1 pb-28 md:pb-0">
                {/* Mobile: filter button */}
                <div className="mb-4 flex lg:hidden">
                    <Button
                        color={hasActiveFilters ? "primary" : "secondary"}
                        size="sm"
                        iconLeading={FilterLines}
                        onClick={() => setDrawerOpen(true)}
                    >
                        Filtrlar
                    </Button>
                </div>

                {/* Toolbar */}
                <ProductToolbar
                    total={total}
                    isLoading={isLoading}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    searchValue={searchDraft}
                    onSearchChange={setSearchDraft}
                    onSearchSubmit={submitSearch}
                />

                {/* Product grid */}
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
