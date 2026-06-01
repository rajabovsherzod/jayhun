"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";
import type { ProductFilters } from "./use-product-filters";
import type { ProductsResponse } from "./use-products";

const PAGE_SIZE = 12;

export function useInfiniteProducts(filters: ProductFilters) {
    return useInfiniteQuery({
        queryKey: [...qk.products(filters), "infinite"] as const,
        queryFn: async ({ pageParam }) => {
            const params = new URLSearchParams();
            if (filters.q) params.set("q", filters.q);
            if (filters.category) params.set("category", filters.category);
            if (filters.sort) params.set("sort", filters.sort);
            if (filters.min_price) params.set("min_price", filters.min_price);
            if (filters.max_price) params.set("max_price", filters.max_price);
            params.set("page", String(pageParam));
            params.set("limit", String(PAGE_SIZE));

            // Backend: { success, data: [...products], meta: { total, page, totalPages } }
            const res = await api.get<{ data: any[]; meta: any }>(`/products?${params}`);
            const items = Array.isArray(res.data.data) ? res.data.data : [];
            const meta = res.data.meta ?? {};
            const total = Number(meta.total ?? 0);
            return {
                items: items as ProductsResponse["items"],
                total,
                page: Number(meta.page ?? pageParam),
                totalPages: Number(meta.totalPages ?? (Math.ceil(total / PAGE_SIZE) || 1)),
            } satisfies ProductsResponse;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
        staleTime: 30_000,
    });
}
