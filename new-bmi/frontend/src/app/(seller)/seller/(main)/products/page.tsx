"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { sellerProductsApi } from "@/lib/seller-api";
import { ProductStatusBadge } from "@/components/agro/seller/products/product-status-badge";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Plus, Edit01, Trash01 } from "@untitledui/icons";
import { NativeSelect } from "@/components/base/select/select-native";

const STATUS_OPTIONS = [
    { value: "", label: "Barchasi" },
    { value: "active",  label: "Faol" },
    { value: "pending", label: "Kutilmoqda" },
    { value: "rejected",label: "Rad etildi" },
    { value: "draft",   label: "Qoralama" },
];

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function SellerProductsPage() {
    const [statusFilter, setStatusFilter] = useState("");
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["my-products", statusFilter],
        queryFn: () => sellerProductsApi.getMyProducts({ status: statusFilter || undefined }),
    });

    const { mutate: deleteProduct, isPending: deleting } = useMutation({
        mutationFn: (id: string) => sellerProductsApi.delete(id),
        onSuccess: () => { qc.invalidateQueries({ queryKey: ["my-products"] }); setDeleteId(null); },
    });

    const products = data?.items ?? [];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Mahsulotlar"
                subtitle={`${data?.total ?? 0} ta mahsulot`}
                icon="inventory_2"
                action={
                    <Button href="/seller/products/new" color="primary" size="sm" iconLeading={Plus}>Qo'shish</Button>
                }
            />
            <div className="flex flex-col gap-5">

            {/* Filters */}
            <div className="flex items-center gap-3">
                <NativeSelect
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    size="sm"
                    className="w-40"
                />
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                {isLoading ? (
                    <div className="flex flex-col gap-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-4 border-b border-[#f0eded] px-5 py-4">
                                <div className="size-12 animate-pulse rounded-xl bg-[#e8eae8]" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-48 animate-pulse rounded bg-[#e8eae8]" />
                                    <div className="h-3 w-24 animate-pulse rounded bg-[#e8eae8]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 py-16 text-center">
                        <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">inventory_2</span>
                        <p className="text-[14px] font-semibold text-secondary">Mahsulotlar yo'q</p>
                        <Link
                            href="/seller/products/new"
                            className="text-[13px] font-semibold text-[#325f3f] hover:underline"
                        >
                            Birinchi mahsulotni qo'shing →
                        </Link>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#f0eded] bg-[#f9fafb]">
                                <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-tertiary">Mahsulot</th>
                                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-tertiary">Narx</th>
                                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-tertiary">Miqdor</th>
                                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-tertiary">Status</th>
                                <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-tertiary">Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((p) => {
                                const img = p.images.find((i) => i.is_main)?.url ?? p.images[0]?.url;
                                return (
                                    <tr key={p.id} className="border-b border-[#f0eded] last:border-0 hover:bg-[#fafafa] transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#f0f7f2]">
                                                    {img
                                                        ? <Image src={img} alt={p.name_uz} fill className="object-cover" />
                                                        : <span className="absolute inset-0 flex items-center justify-center material-symbols-outlined text-[24px] text-[#c1c9bf]">image</span>
                                                    }
                                                </div>
                                                <div>
                                                    <p className="line-clamp-1 text-[13px] font-semibold text-primary">{p.name_uz}</p>
                                                    <p className="text-[11px] text-tertiary">{p.category?.name_uz ?? "—"}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-[13px] font-semibold text-primary">
                                            {fmt(p.discount_price ?? p.price)} so'm
                                            {p.discount_price && (
                                                <span className="ml-1 text-[11px] font-normal text-tertiary line-through">
                                                    {fmt(p.price)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-[13px] text-secondary">
                                            {p.stock_qty} {p.unit}
                                        </td>
                                        <td className="px-4 py-4">
                                            <ProductStatusBadge status={p.status} />
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/seller/products/${p.id}`}
                                                    className="flex size-8 items-center justify-center rounded-lg text-secondary hover:bg-[#f0f7f2] hover:text-[#325f3f] transition-colors"
                                                >
                                                    <Edit01 className="size-4" />
                                                </Link>
                                                <button
                                                    onClick={() => setDeleteId(p.id)}
                                                    className="flex size-8 items-center justify-center rounded-lg text-secondary hover:bg-red-50 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash01 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Delete confirm modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="mb-2 text-[16px] font-bold text-primary">Mahsulotni o'chirish</h3>
                        <p className="mb-6 text-[13px] text-tertiary">Bu amal qaytarilmaydi. Davom etasizmi?</p>
                        <div className="flex gap-3">
                            <Button
                                color="secondary"
                                size="md"
                                onClick={() => setDeleteId(null)}
                                className="flex-1"
                            >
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
        </div>
    );
}
