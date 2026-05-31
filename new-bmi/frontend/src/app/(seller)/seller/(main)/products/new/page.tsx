"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { sellerProductsApi } from "@/lib/seller-api";
import { ProductForm, type ProductFormValues } from "@/components/agro/seller/products/product-form";
import { PageHeader } from "@/components/agro/seller/page-header";
import { ArrowLeft } from "@untitledui/icons";

export default function NewProductPage() {
    const router = useRouter();
    const qc = useQueryClient();
    const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);

    const { mutate, isPending, error } = useMutation({
        mutationFn: async ({ dto, images }: ProductFormValues) => {
            // 1. Mahsulot yaratish
            const product = await sellerProductsApi.create(dto);

            // 2. Rasmlarni ketma-ket yuklash
            if (images.length > 0) {
                setUploadProgress({ done: 0, total: images.length });
                for (let i = 0; i < images.length; i++) {
                    await sellerProductsApi.uploadImage(product.id, images[i]);
                    setUploadProgress({ done: i + 1, total: images.length });
                }
            }

            return product;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["my-products"] });
            router.replace("/seller/products");
        },
        onSettled: () => setUploadProgress(null),
    });

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Yangi mahsulot qo'shish"
                subtitle="Qo'shilgandan so'ng admin tomonidan tekshiriladi"
                icon="add_box"
                action={
                    <Link
                        href="/seller/products"
                        className="inline-flex items-center gap-1.5 text-[13px] text-tertiary hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="size-4" />
                        Orqaga
                    </Link>
                }
            />

            {apiError && (
                <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-600">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    {apiError}
                </div>
            )}

            {/* Upload progress */}
            {uploadProgress && (
                <div className="mb-5 rounded-xl bg-[#e8f5e9] px-5 py-4">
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

            <ProductForm
                onSubmit={mutate}
                isLoading={isPending}
                submitLabel="Mahsulot yaratish"
            />
        </div>
    );
}
