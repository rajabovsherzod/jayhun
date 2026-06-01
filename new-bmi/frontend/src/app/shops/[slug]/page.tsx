"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { shopsApi, productsApi } from "@/lib/buyer-api";
import { qk } from "@/lib/query-keys";
import { ShopHeader } from "@/components/agro/shop/shop-header";
import { ContactSellerButton } from "@/components/agro/chat/contact-seller-button";
import Link from "next/link";
import Image from "next/image";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

function ProductCard({ p }: { p: any }) {
    const image = p.images?.[0]?.url;
    const price = Number(p.discount_price ?? p.price);
    return (
        <Link href={`/products/${p.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 transition-all hover:shadow-md hover:ring-[#325f3f]/20">
            <div className="relative aspect-[4/3] bg-[#f0f7f2]">
                {image ? (
                    <Image src={image} alt={p.name_uz} fill className="object-cover transition-transform group-hover:scale-105" />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <span className="material-symbols-outlined text-[40px] text-[#c1c9bf]">eco</span>
                    </div>
                )}
                {p.is_organic && (
                    <span className="absolute left-2 top-2 rounded-full bg-[#325f3f] px-2 py-0.5 text-[10px] font-bold text-white">Organik</span>
                )}
            </div>
            <div className="flex flex-col gap-1 p-3">
                <p className="text-[13px] font-semibold text-primary line-clamp-2">{p.name_uz}</p>
                <p className="text-[14px] font-bold text-[#325f3f]">{fmt(price)} so'm <span className="text-[11px] font-normal text-tertiary">/ {p.unit}</span></p>
            </div>
        </Link>
    );
}

export default function ShopStorefrontPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);

    const { data: shop, isLoading: loadingShop } = useQuery({
        queryKey: qk.shop(slug),
        queryFn: () => shopsApi.getBySlug(slug),
    });

    const { data: products, isLoading: loadingProducts } = useQuery({
        queryKey: qk.shopProducts(slug),
        queryFn: () => productsApi.getList({ shop_id: shop?.id, limit: 40 }),
        enabled: !!shop?.id,
    });

    if (loadingShop) {
        return (
            <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
                <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />
            </main>
        );
    }

    if (!shop) {
        return (
            <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
                <div className="rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <p className="text-[16px] font-semibold text-primary">Do'kon topilmadi</p>
                </div>
            </main>
        );
    }

    const items = products?.items ?? [];

    return (
        <main className="mx-auto max-w-[1280px] px-4 pb-28 py-6 md:px-12 md:py-10 md:pb-10">
            <ShopHeader shop={shop} />

            <div className="mt-4 flex justify-end">
                <ContactSellerButton shopId={shop.id} />
            </div>

            <div className="mt-6">
                <h2 className="mb-4 text-[16px] font-bold text-primary">
                    Mahsulotlar
                    {items.length > 0 && <span className="ml-2 text-[13px] font-normal text-tertiary">({items.length} ta)</span>}
                </h2>

                {loadingProducts ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <p className="text-[14px] text-secondary">Bu do'konda hozircha mahsulot yo'q</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                        {items.map((p: any) => <ProductCard key={p.id} p={p} />)}
                    </div>
                )}
            </div>
        </main>
    );
}
