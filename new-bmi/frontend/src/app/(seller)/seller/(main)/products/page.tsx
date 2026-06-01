"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { sellerProductsApi } from "@/lib/seller-api";
import { ProductStatusBadge } from "@/components/agro/seller/products/product-status-badge";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Plus, Edit01, Trash01, Package } from "@untitledui/icons";
import { NativeSelect } from "@/components/base/select/select-native";

const STATUS_OPTIONS = [
    { value: "",          label: "Barcha statuslar" },
    { value: "active",    label: "Faol" },
    { value: "pending",   label: "Kutilmoqda" },
    { value: "rejected",  label: "Rad etildi" },
    { value: "draft",     label: "Qoralama" },
    { value: "hidden",    label: "Yashirin" },
    { value: "out_of_stock", label: "Tugagan" },
];

const fmt = (n: number) =>
    new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function SellerProductsPage() {
    const router = useRouter();
    const [statusFilter, setStatusFilter] = useState("");
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["my-products", statusFilter],
        queryFn: () => sellerProductsApi.getMyProducts({ status: statusFilter || undefined }),
    });

    const { mutate: deleteProduct, isPending: deleting } = useMutation({
        mutationFn: (id: string) => sellerProductsApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["my-products"] });
            setDeleteId(null);
        },
    });

    const products = data?.items ?? [];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Mahsulotlar"
                subtitle={`${data?.total ?? 0} ta mahsulot`}
                icon="inventory_2"
                action={
                    <Button
                        color="primary"
                        size="sm"
                        iconLeading={Plus}
                        onClick={() => router.push("/seller/products/new")}
                    >
                        Qo'shish
                    </Button>
                }
            />

            <div className="flex flex-col gap-5">
                {/* Filter */}
                <div className="flex items-center gap-3">
                    <NativeSelect
                        options={STATUS_OPTIONS}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        size="sm"
                        className="w-44"
                    />
                    {statusFilter && (
                        <button
                            onClick={() => setStatusFilter("")}
                            className="text-[12px] text-tertiary hover:text-primary transition-colors"
                        >
                            Tozalash ×
                        </button>
                    )}
                </div>

                {/* Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                                <div className="aspect-[4/3] animate-pulse bg-[#e8eae8]" />
                                <div className="p-4 space-y-2">
                                    <div className="h-4 w-3/4 animate-pulse rounded-lg bg-[#e8eae8]" />
                                    <div className="h-3 w-1/2 animate-pulse rounded-lg bg-[#e8eae8]" />
                                    <div className="h-5 w-1/3 animate-pulse rounded-lg bg-[#e8eae8]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <Package className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Mahsulotlar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">
                                {statusFilter ? "Bu status uchun mahsulot topilmadi" : "Birinchi mahsulotingizni qo'shing"}
                            </p>
                        </div>
                        <Button
                            color="primary"
                            size="sm"
                            iconLeading={Plus}
                            onClick={() => router.push("/seller/products/new")}
                        >
                            Mahsulot qo'shish
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {products.map((p) => (
                            <ProductCard
                                key={p.id}
                                product={p}
                                onDelete={() => setDeleteId(p.id)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Delete confirm */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-red-50">
                            <Trash01 className="size-6 text-red-500" />
                        </div>
                        <h3 className="text-[16px] font-bold text-primary">Mahsulotni o'chirish</h3>
                        <p className="mt-1.5 mb-6 text-[13px] text-tertiary">
                            Bu amal qaytarilmaydi. Mahsulot to'liq o'chiriladi.
                        </p>
                        <div className="flex gap-3">
                            <Button color="secondary" size="md" onClick={() => setDeleteId(null)} className="flex-1">
                                Bekor qilish
                            </Button>
                            <Button
                                color="primary-destructive"
                                size="md"
                                isLoading={deleting}
                                showTextWhileLoading
                                onClick={() => deleteProduct(deleteId)}
                                className="flex-1"
                            >
                                O'chirish
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Product Card ──────────────────────────────────────────────────────────

function ProductCard({ product: p, onDelete }: { product: any; onDelete: () => void }) {
    const img = p.images?.find((i: any) => i.is_main)?.url ?? p.images?.[0]?.url;
    const price = Number(p.discount_price ?? p.price);
    const oldPrice = p.discount_price ? Number(p.price) : null;
    const stock = Number(p.stock_qty);
    const lowStock = stock > 0 && stock <= 10;

    return (
        <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 transition-all duration-200 hover:shadow-md hover:ring-[#325f3f]/20">
            {/* Image */}
            <Link href={`/seller/products/${p.id}`} className="block">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f0f7f2]">
                    {img ? (
                        <Image
                            src={img}
                            alt={p.name_uz}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">image</span>
                        </div>
                    )}

                    {/* Status badge */}
                    <div className="absolute left-3 top-3">
                        <ProductStatusBadge status={p.status} />
                    </div>

                    {/* Organic badge */}
                    {p.is_organic && (
                        <div className="absolute right-3 top-3">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#325f3f] px-2 py-0.5 text-[10px] font-bold text-white">
                                <span className="material-symbols-outlined icon-fill text-[10px]">eco</span>
                                Organik
                            </span>
                        </div>
                    )}

                    {/* Low stock warning */}
                    {lowStock && (
                        <div className="absolute bottom-0 left-0 right-0 bg-orange-500/90 px-3 py-1.5 text-center">
                            <span className="text-[11px] font-semibold text-white">
                                ⚠ Zaxira kam: {stock} {p.unit}
                            </span>
                        </div>
                    )}
                    {stock === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-red-500/90 px-3 py-1.5 text-center">
                            <span className="text-[11px] font-semibold text-white">Zaxira tugagan</span>
                        </div>
                    )}
                </div>
            </Link>

            {/* Body */}
            <div className="flex flex-1 flex-col p-4">
                <Link href={`/seller/products/${p.id}`} className="block flex-1">
                    <p className="line-clamp-2 text-[14px] font-semibold leading-snug text-primary group-hover:text-[#325f3f] transition-colors">
                        {p.name_uz}
                    </p>
                    {p.category?.name_uz && (
                        <p className="mt-1 text-[11px] text-tertiary">{p.category.name_uz}</p>
                    )}
                </Link>

                {/* Price row */}
                <div className="mt-3 flex items-end justify-between">
                    <div>
                        <p className="text-[16px] font-bold text-[#325f3f]">
                            {fmt(price)} <span className="text-[12px] font-medium">so'm</span>
                        </p>
                        {oldPrice && (
                            <p className="text-[11px] text-tertiary line-through">{fmt(oldPrice)} so'm</p>
                        )}
                    </div>
                    <p className="text-[12px] text-secondary">
                        {fmt(stock)} {p.unit}
                    </p>
                </div>

                {/* Images count */}
                {p.images?.length > 0 && (
                    <div className="mt-2 flex items-center gap-1 text-[11px] text-tertiary">
                        <span className="material-symbols-outlined text-[13px]">photo_library</span>
                        {p.images.length} ta rasm
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex border-t border-[#f0eded]">
                <Link
                    href={`/seller/products/${p.id}`}
                    className="flex flex-1 items-center justify-center gap-2 py-3 text-[12px] font-semibold text-secondary transition-colors hover:bg-[#f0f7f2] hover:text-[#325f3f]"
                >
                    <Edit01 className="size-3.5" />
                    Tahrirlash
                </Link>
                <div className="w-px bg-[#f0eded]" />
                <button
                    onClick={onDelete}
                    className="flex flex-1 items-center justify-center gap-2 py-3 text-[12px] font-semibold text-secondary transition-colors hover:bg-red-50 hover:text-red-600"
                >
                    <Trash01 className="size-3.5" />
                    O'chirish
                </button>
            </div>
        </div>
    );
}
