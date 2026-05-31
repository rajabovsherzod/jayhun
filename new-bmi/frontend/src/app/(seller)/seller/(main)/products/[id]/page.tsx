"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { sellerProductsApi } from "@/lib/seller-api";
import { ProductForm, type ProductFormValues } from "@/components/agro/seller/products/product-form";
import { ArrowLeft } from "@untitledui/icons";

export default function EditProductPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const qc = useQueryClient();

    const { data: products } = useQuery({
        queryKey: ["my-products", ""],
        queryFn: () => sellerProductsApi.getMyProducts(),
    });

    const product = products?.items.find((p) => p.id === id);

    const { mutate: updateMutate, isPending, error } = useMutation({
        mutationFn: ({ dto }: ProductFormValues) => sellerProductsApi.update(id, dto),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["my-products"] });
            router.replace("/seller/products");
        },
    });

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    if (!product) {
        return (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
                <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">search_off</span>
                <p className="text-[14px] font-semibold text-secondary">Mahsulot topilmadi</p>
                <Link href="/seller/products" className="text-[13px] text-[#325f3f] hover:underline">
                    ← Orqaga qaytish
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 max-w-2xl">
            <div>
                <Link
                    href="/seller/products"
                    className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-tertiary hover:text-primary transition-colors"
                >
                    <ArrowLeft className="size-4" />
                    Orqaga
                </Link>
                <h1 className="font-[family-name:var(--font-montserrat)] text-[24px] font-bold text-primary">
                    Mahsulotni tahrirlash
                </h1>
            </div>

            {apiError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-600">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    {apiError}
                </div>
            )}

            <ProductForm
                initial={{
                    name_uz: product.name_uz,
                    price: product.price,
                    discount_price: product.discount_price ?? undefined,
                    unit: product.unit,
                    stock_qty: product.stock_qty,
                    is_organic: product.is_organic,
                    category_id: product.category?.id,
                }}
                existingImages={product.images}
                onSubmit={updateMutate}
                isLoading={isPending}
                submitLabel="Saqlash"
            />
        </div>
    );
}
