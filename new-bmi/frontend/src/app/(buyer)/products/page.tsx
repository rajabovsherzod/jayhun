import { Suspense } from "react";
import { Metadata } from "next";
import { ProductsScreen } from "@/components/agro/products/products-screen";
import { ProductSkeletonGrid } from "@/components/agro/products/product-skeleton";

export const metadata: Metadata = { title: "Mahsulotlar — AGRO MARKET" };

export default function ProductsPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-6 md:px-12 md:pb-10">
                    <div className="mb-6 h-8 w-48 animate-pulse rounded-xl bg-[#e8eae8]" />
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        <ProductSkeletonGrid count={12} />
                    </div>
                </div>
            }
        >
            <ProductsScreen />
        </Suspense>
    );
}
