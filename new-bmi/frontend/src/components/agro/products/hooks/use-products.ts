import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

export type ProductFilters = {
    q?: string;
    category?: string;
    sort?: "price_asc" | "price_desc" | "rating" | "newest" | "popular";
    page?: number;
    limit?: number;
};

export type ProductImage = { url: string; is_main: boolean };

export type Product = {
    id: string;
    slug: string;
    name_uz: string;
    price: number;
    discount_price?: number | null;
    unit: string;
    stock_qty: number;
    rating: number;
    is_organic: boolean;
    is_perishable: boolean;
    images: ProductImage[];
    shop: { id: string; name: string; slug: string };
    category: { id: string; name_uz: string };
};

export type ProductsResponse = {
    items: Product[];
    total: number;
    page: number;
    totalPages: number;
};

export const useProducts = (filters: ProductFilters = {}) =>
    useQuery({
        queryKey: qk.products(filters as any),
        queryFn: async () => {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v !== undefined && v !== "") params.set(k, String(v));
            });
            const { data } = await api.get<{ data: ProductsResponse }>(`/products?${params}`);
            return data.data;
        },
        staleTime: 30_000,
        placeholderData: (prev) => prev,
    });
