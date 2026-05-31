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

            const { data } = await api.get<{ data: ProductsResponse }>(`/products?${params}`);
            const raw = (data.data ?? data) as Record<string, unknown>;
            return {
                items: (raw.items ?? raw.results ?? raw.products ?? []) as ProductsResponse["items"],
                total: (raw.total ?? raw.count ?? 0) as number,
                page: (raw.page ?? pageParam) as number,
                totalPages: (raw.totalPages ?? raw.total_pages ??
                    Math.ceil(((raw.total ?? raw.count ?? 0) as number) / PAGE_SIZE)) as number,
            } satisfies ProductsResponse;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
        staleTime: 30_000,
    });
}
