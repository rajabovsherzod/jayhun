"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { cartApi, type CartItem } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Trash01, Minus, Plus, ShoppingCart01, ArrowRight } from "@untitledui/icons";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function CartPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const qc = useQueryClient();
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";

    const { data: cart, isLoading } = useQuery({
        queryKey: ["cart"],
        queryFn: cartApi.get,
        enabled: isBuyer,
    });

    const { mutate: updateItem } = useMutation({
        mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
            cartApi.updateItem(itemId, quantity),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
    });

    const { mutate: removeItem, variables: removingId } = useMutation({
        mutationFn: (itemId: string) => cartApi.removeItem(itemId),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
    });

    const { mutate: clearCart, isPending: clearing } = useMutation({
        mutationFn: cartApi.clear,
        onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
    });

    if (status === "loading" || (isBuyer && isLoading)) return <CartSkeleton />;

    if (!isBuyer) {
        return (
            <main className="mx-auto flex max-w-[480px] flex-col items-center gap-5 px-4 py-20 text-center">
                <div className="flex size-20 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                    <ShoppingCart01 className="size-10 text-[#325f3f]/50" />
                </div>
                <div>
                    <p className="text-[18px] font-bold text-primary">Savatni ko'rish uchun kiring</p>
                    <p className="mt-1 text-[13px] text-tertiary">Xarid qilish uchun tizimga kiring</p>
                </div>
                <Button color="primary" size="lg" href="/auth">Kirish</Button>
            </main>
        );
    }

    const items = cart?.items ?? [];
    const issues = items.filter((i) => i.isPriceChanged || !i.isAvailable);
    const subtotal = items.reduce((s, i) => s + i.currentPrice * Number(i.quantity), 0);

    // Group by shop
    const shops: Record<string, CartItem[]> = {};
    items.forEach((item) => {
        const shopId = item.product.shop.id;
        shops[shopId] = shops[shopId] ?? [];
        shops[shopId].push(item);
    });
    const shopGroups = Object.entries(shops);

    return (
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-[22px] font-bold text-primary">Savat</h1>
                {items.length > 0 && (
                    <Button
                        color="link-destructive"
                        size="sm"
                        isLoading={clearing}
                        onClick={() => clearCart()}
                    >
                        Hammasini tozalash
                    </Button>
                )}
            </div>

            {items.length === 0 ? (
                <div className="flex flex-col items-center gap-5 rounded-2xl bg-white py-24 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <div className="flex size-20 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                        <ShoppingCart01 className="size-10 text-[#325f3f]/40" />
                    </div>
                    <div>
                        <p className="text-[18px] font-bold text-primary">Savat bo'sh</p>
                        <p className="mt-1 text-[13px] text-tertiary">Mahsulotlarni qo'shing va buyurtma bering</p>
                    </div>
                    <Button color="primary" size="lg" href="/products">Mahsulotlarni ko'rish</Button>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Items — left 2/3 */}
                    <div className="flex flex-col gap-4 lg:col-span-2">
                        {/* Warnings */}
                        {issues.length > 0 && (
                            <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200">
                                <p className="mb-1.5 text-[12px] font-bold text-amber-700">⚠ Diqqat:</p>
                                {issues.map((item) => (
                                    <p key={item.id} className="text-[12px] text-amber-700">
                                        {item.isPriceChanged && `"${item.product.name_uz}" narxi o'zgardi: ${fmt(item.currentPrice)} so'm`}
                                        {!item.isAvailable && `"${item.product.name_uz}" hozir mavjud emas`}
                                    </p>
                                ))}
                            </div>
                        )}

                        {/* Shop groups */}
                        {shopGroups.map(([shopId, shopItems]) => (
                            <div key={shopId} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                                <div className="flex items-center gap-2 border-b border-[#f0eded] px-5 py-3">
                                    <span className="material-symbols-outlined icon-fill text-[16px] text-[#325f3f]">store</span>
                                    <p className="text-[13px] font-bold text-primary">{shopItems[0].product.shop.name}</p>
                                </div>
                                <div className="flex flex-col">
                                    {shopItems.map((item) => (
                                        <CartItemRow
                                            key={item.id}
                                            item={item}
                                            onQtyChange={(q) => updateItem({ itemId: item.id, quantity: q })}
                                            onRemove={() => removeItem(item.id)}
                                            removing={removingId === item.id}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary — right 1/3 */}
                    <div className="flex flex-col gap-4">
                        <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                            <h3 className="mb-4 text-[15px] font-bold text-primary">Buyurtma xulosasi</h3>
                            <div className="flex flex-col gap-2 border-b border-[#f0eded] pb-4">
                                <div className="flex justify-between text-[13px]">
                                    <span className="text-secondary">Mahsulotlar ({items.length} ta)</span>
                                    <span className="font-semibold text-primary">{fmt(subtotal)} so'm</span>
                                </div>
                                <div className="flex justify-between text-[13px]">
                                    <span className="text-secondary">Yetkazib berish</span>
                                    <span className="font-semibold text-[#325f3f]">Keyingi bosqichda</span>
                                </div>
                            </div>
                            <div className="flex justify-between pt-3 text-[15px]">
                                <span className="font-bold text-primary">Jami</span>
                                <span className="font-bold text-[#325f3f]">{fmt(subtotal)} so'm</span>
                            </div>
                            <Button
                                color="primary"
                                size="lg"
                                iconTrailing={ArrowRight}
                                onClick={() => router.push("/checkout")}
                                isDisabled={issues.some((i) => !i.isAvailable)}
                                className="mt-4 w-full"
                            >
                                Buyurtma berish
                            </Button>
                            {issues.some((i) => !i.isAvailable) && (
                                <p className="mt-2 text-center text-[11px] text-red-500">
                                    Mavjud bo'lmagan mahsulotlarni o'chiring
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

function CartItemRow({
    item,
    onQtyChange,
    onRemove,
    removing,
}: {
    item: CartItem;
    onQtyChange: (q: number) => void;
    onRemove: () => void;
    removing: boolean;
}) {
    const img = item.product.images?.[0]?.url;
    const price = item.currentPrice;
    const stock = Number(item.product.stock_qty);

    return (
        <div className={`flex items-start gap-3 border-b border-[#f0eded] p-4 last:border-0 ${!item.isAvailable ? "opacity-60" : ""}`}>
            <Link href={`/products/${item.product.slug}`}>
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#f0f7f2]">
                    {img ? (
                        <Image src={img} alt={item.product.name_uz} fill className="object-cover" />
                    ) : (
                        <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-[28px] text-[#c1c9bf]">image</span>
                    )}
                </div>
            </Link>
            <div className="flex-1 min-w-0">
                <Link href={`/products/${item.product.slug}`}>
                    <p className="line-clamp-2 text-[13px] font-semibold text-primary hover:text-[#325f3f]">
                        {item.product.name_uz}
                    </p>
                </Link>
                {item.isPriceChanged && (
                    <p className="text-[11px] text-amber-600">Narx o'zgardi</p>
                )}
                {!item.isAvailable && (
                    <p className="text-[11px] text-red-500">Mavjud emas</p>
                )}
                <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center overflow-hidden rounded-lg bg-[#325f3f]">
                        <ButtonUtility
                            onClick={() => onQtyChange(Math.max(1, Number(item.quantity) - 1))}
                            className="flex size-8 items-center justify-center transition-colors hover:bg-white/15"
                        >
                            <Minus className="size-3 text-white" />
                        </ButtonUtility>
                        <span className="w-8 text-center text-[12px] font-bold text-white">{item.quantity}</span>
                        <ButtonUtility
                            onClick={() => onQtyChange(Math.min(stock, Number(item.quantity) + 1))}
                            isDisabled={Number(item.quantity) >= stock}
                            className="flex size-8 items-center justify-center transition-colors hover:bg-white/15 disabled:opacity-40"
                        >
                            <Plus className="size-3 text-white" />
                        </ButtonUtility>
                    </div>
                    <p className="text-[13px] font-bold text-[#325f3f]">{fmt(price * Number(item.quantity))} so'm</p>
                    <ButtonUtility
                        onClick={onRemove}
                        isDisabled={removing}
                        className="text-tertiary transition-colors hover:text-red-500 disabled:opacity-50"
                    >
                        <Trash01 className="size-4" />
                    </ButtonUtility>
                </div>
            </div>
        </div>
    );
}

function CartSkeleton() {
    return (
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
            <div className="mb-6 h-7 w-24 animate-pulse rounded-xl bg-[#e8eae8]" />
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="flex flex-col gap-3 lg:col-span-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
                <div className="h-48 animate-pulse rounded-2xl bg-[#e8eae8]" />
            </div>
        </main>
    );
}
