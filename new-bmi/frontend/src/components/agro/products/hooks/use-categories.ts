"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

export type Category = {
    id: string;
    name_uz: string;
    slug: string;
    product_count?: number;
};

export function useCategories() {
    return useQuery({
        queryKey: qk.categories(),
        queryFn: async () => {
            const { data } = await api.get<{ data: Category[] }>("/categories");
            return data.data;
        },
        staleTime: 1000 * 60 * 10,
    });
}
