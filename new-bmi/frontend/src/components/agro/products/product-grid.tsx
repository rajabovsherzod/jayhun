"use client";

import { useCallback } from "react";
import { ProductCard, type ProductCardProps } from "./product-card";
import { ProductSkeletonGrid } from "./product-skeleton";
import { InfiniteScrollTrigger } from "./infinite-scroll-trigger";
import { useInfiniteProducts } from "./hooks/use-infinite-products";
import type { ProductFilters } from "./hooks/use-product-filters";
import type { Product } from "./hooks/use-products";

interface ProductGridProps {
    filters: ProductFilters;
    viewMode?: "grid" | "list";
}

const UNITS: Record<string, string> = {
    kg: "kg", gramm: "g", tonna: "t", litr: "l", dona: "dona", quti: "quti",
};

function toCardProps(p: Product): ProductCardProps {
    const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));
    const displayPrice = p.discount_price != null && p.discount_price < p.price
        ? p.discount_price
        : p.price;
    const mainImg = p.images.find((i) => i.is_main)?.url ?? p.images[0]?.url ?? "";

    return {
        id: p.id,
        name: p.name_uz,
        price: fmt(displayPrice),
        unit: UNITS[p.unit] ?? p.unit,
        location: p.shop.name,
        imageUrl: mainImg,
        badge: p.is_organic ? "Organik" : undefined,
        badgeVariant: "organic",
        rating: p.rating,
        slug: p.slug,
    };
}

const EmptyState = ({ query }: { query?: string }) => (
    <div className="col-span-full flex flex-col items-center gap-3 py-24 text-center">
        <span className="material-symbols-outlined text-[56px] text-[#c1c9bf]">
            {query ? "search_off" : "inventory_2"}
        </span>
        <p className="text-[15px] font-semibold text-secondary">
            {query ? `"${query}" bo'yicha hech narsa topilmadi` : "Mahsulotlar yo'q"}
        </p>
        <p className="text-[13px] text-tertiary">
            {query ? "Boshqa kalit so'z yoki filtrlar bilan urinib ko'ring" : "Hozircha katalog bo'sh"}
        </p>
    </div>
);

const ErrorState = () => (
    <div className="col-span-full flex items-center gap-3 rounded-2xl bg-red-50 px-5 py-4 ring-1 ring-red-100">
        <span className="material-symbols-outlined text-[20px] text-red-400">error</span>
        <p className="text-[13px] text-red-600">
            Mahsulotlarni yuklashda xatolik. Server ulanishini tekshiring.
        </p>
    </div>
);

export const ProductGrid = ({ filters, viewMode = "grid" }: ProductGridProps) => {
    const {
        data,
        isLoading,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteProducts(filters);

    const handleIntersect = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    const allProducts = data?.pages.flatMap((p) => p.items ?? []).filter((item): item is Product => item != null) ?? [];

    return (
        <div className={viewMode === "list"
            ? "flex flex-col gap-3"
            : "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
        }>
            {isLoading && <ProductSkeletonGrid count={12} />}

            {isError && <ErrorState />}

            {!isLoading && !isError && allProducts.length === 0 && (
                <EmptyState query={filters.q} />
            )}

            {allProducts.map((p) => (
                <ProductCard key={p.id} {...toCardProps(p)} />
            ))}

            {isFetchingNextPage && <ProductSkeletonGrid count={4} />}

            <InfiniteScrollTrigger
                onIntersect={handleIntersect}
                hasNextPage={!!hasNextPage}
                isFetching={isFetchingNextPage}
            />
        </div>
    );
};
