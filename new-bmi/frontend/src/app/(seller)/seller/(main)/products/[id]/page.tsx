"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { sellerProductsApi } from "@/lib/seller-api";
import { ProductForm, type ProductFormValues } from "@/components/agro/seller/products/product-form";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { ArrowLeft, Upload01 } from "@untitledui/icons";
import { ProductStatusBadge } from "@/components/agro/seller/products/product-status-badge";

export default function EditProductPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const qc = useQueryClient();
    const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);

    // Fetch this specific product from the list cache or refetch
    const { data: products, isLoading } = useQuery({
        queryKey: ["my-products", ""],
        queryFn: () => sellerProductsApi.getMyProducts(),
    });

    const product = products?.items.find((p: any) => p.id === id);

    const { mutate: updateMutate, isPending, error } = useMutation({
        mutationFn: async ({ dto, images }: ProductFormValues) => {
            await sellerProductsApi.update(id, dto);

            if (images.length > 0) {
                setUploadError(null);
                setUploadProgress({ done: 0, total: images.length });
                try {
                    for (let i = 0; i < images.length; i++) {
                        await sellerProductsApi.uploadImage(id, images[i]);
                        setUploadProgress({ done: i + 1, total: images.length });
                    }
                } catch {
                    setUploadError("Ba'zi rasmlar yuklanmadi");
                } finally {
                    setUploadProgress(null);
                }
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["my-products"] });
            router.replace("/seller/products");
        },
    });

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    if (isLoading) {
        return (
            <div className="flex flex-col gap-5">
                <div className="h-16 animate-pulse rounded-2xl bg-[#e8eae8]" />
                <div className="grid gap-5 lg:grid-cols-2">
                    <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
                <span className="material-symbols-outlined text-[56px] text-[#c1c9bf]">search_off</span>
                <div>
                    <p className="text-[15px] font-semibold text-primary">Mahsulot topilmadi</p>
                    <p className="mt-1 text-[13px] text-tertiary">Bu mahsulot mavjud emas yoki o'chirilgan</p>
                </div>
                <Link href="/seller/products">
                    <Button color="secondary" size="sm" iconLeading={ArrowLeft}>Ro'yxatga qaytish</Button>
                </Link>
            </div>
        );
    }

    const mainImg = product.images?.find((i: any) => i.is_main)?.url ?? product.images?.[0]?.url;

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Mahsulotni tahrirlash"
                subtitle={product.name_uz}
                icon="edit"
                action={
                    <Link href="/seller/products">
                        <Button color="secondary" size="sm" iconLeading={ArrowLeft}>Orqaga</Button>
                    </Link>
                }
            />

            <div className="flex flex-col gap-5">
                {/* Status + preview bar */}
                <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    {mainImg && (
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                            <Image src={mainImg} alt={product.name_uz} fill className="object-cover" />
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="truncate text-[14px] font-bold text-primary">{product.name_uz}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                            <ProductStatusBadge status={product.status} />
                            <span className="text-[12px] text-tertiary">
                                {product.images?.length ?? 0} ta rasm
                            </span>
                            {product.status === "pending" && (
                                <span className="text-[11px] text-yellow-700">· Admin tekshirmoqda</span>
                            )}
                            {product.status === "rejected" && product.rejection_reason && (
                                <span className="text-[11px] text-red-600">· {product.rejection_reason}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Existing images */}
                {product.images?.length > 0 && (
                    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined icon-fill text-[16px] text-[#325f3f]">photo_library</span>
                            <h3 className="text-[13px] font-bold text-primary">Mavjud rasmlar</h3>
                            <span className="text-[12px] text-tertiary">({product.images.length}/10)</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                            {product.images.map((img: any, i: number) => (
                                <div
                                    key={img.id ?? i}
                                    className="relative aspect-square overflow-hidden rounded-xl ring-2 ring-transparent transition-all hover:ring-[#325f3f]/30"
                                >
                                    <Image src={img.url} alt="" fill className="object-cover" />
                                    {img.is_main && (
                                        <div className="absolute inset-x-0 bottom-0 bg-[#325f3f]/80 py-0.5 text-center">
                                            <span className="text-[9px] font-bold text-white">ASOSIY</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upload progress */}
                {uploadProgress && (
                    <div className="rounded-xl bg-[#e8f5e9] px-5 py-4">
                        <div className="mb-2 flex items-center justify-between text-[13px] font-semibold text-[#325f3f]">
                            <span>Rasmlar yuklanmoqda…</span>
                            <span>{uploadProgress.done}/{uploadProgress.total}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#c8e6c9]">
                            <div
                                className="h-full rounded-full bg-[#325f3f] transition-all duration-300"
                                style={{ width: `${(uploadProgress.done / uploadProgress.total) * 100}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Errors */}
                {(apiError || uploadError) && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-600 ring-1 ring-red-100">
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        {apiError ?? uploadError}
                    </div>
                )}

                {/* Form */}
                <ProductForm
                    initial={{
                        name_uz:        product.name_uz ?? "",
                        name_ru:        product.name_ru ?? "",
                        description_uz: product.description_uz ?? "",
                        description_ru: product.description_ru ?? "",
                        price:          Number(product.price) || 0,
                        discount_price: product.discount_price ? Number(product.discount_price) || undefined : undefined,
                        unit:           product.unit ?? "kg",
                        stock_qty:      Number(product.stock_qty) || 0,
                        min_order_qty:  Number(product.min_order_qty) || 1,
                        low_stock_alert_qty: Number(product.low_stock_alert_qty) || 5,
                        is_organic:     product.is_organic ?? false,
                        is_perishable:  product.is_perishable ?? false,
                        requires_cold_chain: product.requires_cold_chain ?? false,
                        category_id:    product.category?.id,
                        origin_region:  product.origin_region ?? "",
                        harvest_date:   product.harvest_date
                            ? new Date(product.harvest_date).toISOString().slice(0, 10)
                            : "",
                    }}
                    existingImages={product.images ?? []}
                    onSubmit={updateMutate}
                    isLoading={isPending}
                    submitLabel="O'zgarishlarni saqlash"
                />
            </div>
        </div>
    );
}
