"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type SortValue = "newest" | "popular" | "rating" | "price_asc" | "price_desc";

export type ProductFilters = {
    q?: string;
    category?: string;
    sort: SortValue;
    min_price?: string;
    max_price?: string;
};

export function useProductFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const filters: ProductFilters = useMemo(
        () => ({
            q: searchParams.get("q") || undefined,
            category: searchParams.get("category") || undefined,
            sort: (searchParams.get("sort") as SortValue) || "newest",
            min_price: searchParams.get("min_price") || undefined,
            max_price: searchParams.get("max_price") || undefined,
        }),
        [searchParams],
    );

    const setFilters = useCallback(
        (updates: Partial<Record<string, string | null>>) => {
            const params = new URLSearchParams(searchParams.toString());
            Object.entries(updates).forEach(([key, value]) => {
                if (value === null || value === "" || value === undefined) {
                    params.delete(key);
                } else {
                    params.set(key, value);
                }
            });
            router.push(`${pathname}?${params.toString()}`, { scroll: false });
        },
        [router, pathname, searchParams],
    );

    const clearFilters = useCallback(() => {
        router.push(pathname, { scroll: false });
    }, [router, pathname]);

    const hasActiveFilters = !!(
        filters.category || filters.min_price || filters.max_price || filters.q
    );

    return { filters, setFilters, clearFilters, hasActiveFilters };
}
