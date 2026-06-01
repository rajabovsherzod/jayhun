"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { productsApi, cartApi, buyerReviewsApi } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { FreshnessBadges } from "@/components/agro/products/freshness-badges";
import { PreorderBox } from "@/components/agro/products/preorder-box";
import { ContactSellerButton } from "@/components/agro/chat/contact-seller-button";
import { ArrowLeft, ShoppingCart01, Star01, Minus, Plus } from "@untitledui/icons";
import { useRouter } from "next/navigation";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function ProductDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const router = useRouter();
    const { data: session } = useSession();
    const qc = useQueryClient();

    const [qty, setQty] = useState(1);
    const [activeImg, setActiveImg] = useState(0);
    const [cartMsg, setCartMsg] = useState<"added" | "error" | null>(null);

    const { data: product, isLoading } = useQuery({
        queryKey: ["product", slug],
        queryFn: () => productsApi.getBySlug(slug),
        enabled: !!slug,
    });

    const { data: reviews = [] } = useQuery({
        queryKey: ["product-reviews", product?.id],
        queryFn: () => buyerReviewsApi.getProductReviews(product!.id),
        enabled: !!product?.id,
    });

    const { mutate: addToCart, isPending: addingToCart } = useMutation({
        mutationFn: () => cartApi.addItem(product!.id, qty),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["cart"] });
            setCartMsg("added");
            setTimeout(() => setCartMsg(null), 3000);
        },
        onError: () => {
            setCartMsg("error");
            setTimeout(() => setCartMsg(null), 3000);
        },
    });

    if (isLoading) return <ProductDetailSkeleton />;

    if (!product) {
        return (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
                <span className="material-symbols-outlined text-[56px] text-[#c1c9bf]">search_off</span>
                <p className="text-[15px] font-semibold text-primary">Mahsulot topilmadi</p>
                <Button color="secondary" size="sm" iconLeading={ArrowLeft} onClick={() => router.back()}>Orqaga</Button>
            </div>
        );
    }

    const images: { url: string; is_main: boolean }[] = product.images ?? [];
    const price = Number(product.discount_price ?? product.price);
    const oldPrice = product.discount_price ? Number(product.price) : null;
    const minQty = Number(product.min_order_qty ?? 1);
    const stock = Number(product.stock_qty);
    const isBuyer = session?.user?.role === "buyer";

    const discountPct = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

    return (
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
            {/* Breadcrumb */}
            <nav className="mb-6 flex items-center gap-2 text-[12px] text-tertiary">
                <Link href="/" className="hover:text-primary">Bosh sahifa</Link>
                <span>/</span>
                <Link href="/products" className="hover:text-primary">Mahsulotlar</Link>
                {product.category && (
                    <>
                        <span>/</span>
                        <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary">
                            {product.category.name_uz}
                        </Link>
                    </>
                )}
                <span>/</span>
                <span className="text-primary truncate max-w-[160px]">{product.name_uz}</span>
            </nav>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* ── Images ── */}
                <div className="flex flex-col gap-3">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#f0f7f2]">
                        {images[activeImg] ? (
                            <Image
                                src={images[activeImg].url}
                                alt={product.name_uz}
                                fill
                                className="object-cover"
                                priority
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <span className="material-symbols-outlined text-[72px] text-[#c1c9bf]">image</span>
                            </div>
                        )}
                        {product.is_organic && (
                            <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#325f3f] px-2.5 py-1 text-[11px] font-bold text-white">
                                <span className="material-symbols-outlined icon-fill text-[12px]">eco</span>
                                Organik
                            </div>
                        )}
                        {discountPct > 0 && (
                            <div className="absolute right-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold text-white">
                                -{discountPct}%
                            </div>
                        )}
                    </div>
                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {images.map((img, i) => (
                                <ButtonUtility
                                    key={i}
                                    onClick={() => setActiveImg(i)}
                                    className={`relative size-16 shrink-0 overflow-hidden rounded-xl ring-2 transition-all ${
                                        activeImg === i ? "ring-[#325f3f]" : "ring-transparent hover:ring-[#325f3f]/30"
                                    }`}
                                >
                                    <Image src={img.url} alt="" fill className="object-cover" />
                                </ButtonUtility>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Info ── */}
                <div className="flex flex-col gap-5">
                    {/* Header */}
                    <div>
                        {product.category && (
                            <p className="mb-1 text-[12px] font-semibold text-[#325f3f]">{product.category.name_uz}</p>
                        )}
                        <h1 className="text-[22px] font-bold leading-tight text-primary">{product.name_uz}</h1>
                        {product.origin_region && (
                            <p className="mt-1 flex items-center gap-1 text-[12px] text-tertiary">
                                <span className="material-symbols-outlined text-[14px]">location_on</span>
                                {product.origin_region}
                            </p>
                        )}

                        {/* Rating */}
                        {product.rating > 0 && (
                            <div className="mt-2 flex items-center gap-1.5">
                                <div className="flex items-center gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star01 key={i} className={`size-3.5 ${i < Math.round(product.rating) ? "text-amber-400" : "text-[#e8eae8]"}`} />
                                    ))}
                                </div>
                                <span className="text-[12px] font-semibold text-primary">{Number(product.rating).toFixed(1)}</span>
                                <span className="text-[11px] text-tertiary">({reviews.length} ta sharh)</span>
                            </div>
                        )}
                    </div>

                    {/* Price */}
                    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex items-end gap-3">
                            <p className="text-[28px] font-bold text-[#325f3f]">
                                {fmt(price)} <span className="text-[16px] font-medium">so'm</span>
                            </p>
                            {oldPrice && (
                                <p className="mb-1 text-[14px] text-tertiary line-through">{fmt(oldPrice)} so'm</p>
                            )}
                        </div>
                        <p className="mt-0.5 text-[12px] text-tertiary">1 {product.unit} uchun narx</p>
                    </div>

                    {/* Freshness + agro badges */}
                    <FreshnessBadges product={product} />
                    {stock > 0 && stock <= 10 && (
                        <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 ring-1 ring-red-200">
                            ⚠ {stock} {product.unit} qoldi
                        </span>
                    )}

                    {/* Meta */}
                    <div className="grid grid-cols-2 gap-2">
                        {product.harvest_date && (
                            <MetaItem icon="agriculture" label="Hosilga kirdi" value={new Date(product.harvest_date).toLocaleDateString("uz-UZ")} />
                        )}
                        {product.expiry_date && (
                            <MetaItem icon="event" label="Yaroqlilik muddati" value={new Date(product.expiry_date).toLocaleDateString("uz-UZ")} />
                        )}
                        {product.min_order_qty > 1 && (
                            <MetaItem icon="shopping_basket" label="Minimal buyurtma" value={`${product.min_order_qty} ${product.unit}`} />
                        )}
                        <MetaItem icon="inventory" label="Mavjud" value={stock > 0 ? `${fmt(stock)} ${product.unit}` : "Tugagan"} />
                    </div>

                    {/* Shop info + contact */}
                    <div className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-[#c1c9bf]/20">
                        <Link href={`/shops/${product.shop?.slug}`} className="flex flex-1 items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-[#325f3f]/10">
                                <span className="material-symbols-outlined icon-fill text-[20px] text-[#325f3f]">store</span>
                            </div>
                            <div>
                                <p className="text-[13px] font-bold text-primary">{product.shop?.name}</p>
                                {product.shop?.region && (
                                    <p className="text-[11px] text-tertiary">{product.shop.region}</p>
                                )}
                            </div>
                        </Link>
                        {product.shop?.id && (
                            <ContactSellerButton shopId={product.shop.id} productId={product.id} />
                        )}
                    </div>

                    {/* Add to cart */}
                    {isBuyer && stock > 0 ? (
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                {/* Qty stepper */}
                                <div className="flex items-center overflow-hidden rounded-xl bg-[#325f3f]">
                                    <ButtonUtility
                                        onClick={() => setQty((q) => Math.max(minQty, q - 1))}
                                        isDisabled={qty <= minQty}
                                        className="flex size-11 items-center justify-center transition-colors hover:bg-white/15 disabled:opacity-40"
                                    >
                                        <Minus className="size-4 text-white" />
                                    </ButtonUtility>
                                    <span className="w-10 text-center text-[15px] font-bold text-white">{qty}</span>
                                    <ButtonUtility
                                        onClick={() => setQty((q) => Math.min(stock, q + 1))}
                                        isDisabled={qty >= stock}
                                        className="flex size-11 items-center justify-center transition-colors hover:bg-white/15 disabled:opacity-40"
                                    >
                                        <Plus className="size-4 text-white" />
                                    </ButtonUtility>
                                </div>
                                <p className="text-[12px] text-secondary">
                                    <span className="font-semibold text-primary">{product.unit}</span> · min {minQty}
                                </p>
                            </div>
                            <Button
                                color="primary"
                                size="lg"
                                iconLeading={ShoppingCart01}
                                isLoading={addingToCart}
                                showTextWhileLoading
                                onClick={() => addToCart()}
                            >
                                Savatga qo'shish · {fmt(price * qty)} so'm
                            </Button>
                            {cartMsg === "added" && (
                                <p className="text-center text-[12px] font-semibold text-[#325f3f]">✓ Savatga qo'shildi!</p>
                            )}
                            {cartMsg === "error" && (
                                <p className="text-center text-[12px] font-semibold text-red-600">Xato yuz berdi</p>
                            )}
                        </div>
                    ) : !isBuyer ? (
                        <Button color="primary" size="lg" href="/auth">
                            Xarid qilish uchun kiring
                        </Button>
                    ) : (
                        <div className="flex flex-col gap-3">
                            <div className="rounded-xl bg-red-50 px-4 py-3 text-center text-[13px] font-semibold text-red-600 ring-1 ring-red-200">
                                Mahsulot tugagan
                            </div>
                            {/* Pre-order: stock tugagan bo'lsa ham max_preorder_days bo'lsa ko'rsat */}
                        </div>
                    )}

                    {/* Pre-order box — maxPreorderDays > 0 bo'lsa hamisha ko'rsat */}
                    {isBuyer && (product.max_preorder_days ?? 0) > 0 && (
                        <PreorderBox
                            maxPreorderDays={product.max_preorder_days}
                            price={price}
                            unit={product.unit}
                            quantity={qty}
                            onOrder={(harvestDate) => {
                                const params = new URLSearchParams({
                                    type: "pre_order",
                                    harvest: harvestDate,
                                    product_id: product.id,
                                    shop_id: product.shop.id,
                                    qty: String(qty),
                                });
                                router.push(`/checkout?${params.toString()}`);
                            }}
                        />
                    )}
                </div>
            </div>

            {/* Description */}
            {product.description_uz && (
                <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <h2 className="mb-3 text-[16px] font-bold text-primary">Mahsulot haqida</h2>
                    <p className="text-[14px] leading-relaxed text-secondary">{product.description_uz}</p>
                </div>
            )}

            {/* Reviews */}
            <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
                <h2 className="mb-4 text-[16px] font-bold text-primary">
                    Sharhlar {reviews.length > 0 && <span className="text-tertiary font-normal">({reviews.length})</span>}
                </h2>
                {reviews.length === 0 ? (
                    <p className="text-[13px] text-tertiary">Bu mahsulotga hali sharh yozilmagan</p>
                ) : (
                    <div className="flex flex-col gap-4">
                        {reviews.map((r: any) => (
                            <div key={r.id} className="border-t border-[#f0eded] pt-4 first:border-0 first:pt-0">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex size-8 items-center justify-center rounded-full bg-[#325f3f]/10 text-[12px] font-bold text-[#325f3f]">
                                            {(r.user?.full_name ?? "?")[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-[13px] font-semibold text-primary">{r.user?.full_name ?? "Anonim"}</p>
                                            <p className="text-[11px] text-tertiary">{new Date(r.created_at).toLocaleDateString("uz-UZ")}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star01 key={i} className={`size-3 ${i < r.rating ? "text-amber-400" : "text-[#e8eae8]"}`} />
                                        ))}
                                    </div>
                                </div>
                                {r.comment && <p className="mt-2 text-[13px] text-secondary">{r.comment}</p>}
                                {r.seller_reply && (
                                    <div className="mt-2 rounded-xl bg-[#f0f7f2] px-3 py-2">
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#325f3f]">Savdogar javobi</p>
                                        <p className="mt-0.5 text-[12px] text-secondary">{r.seller_reply}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}

function MetaItem({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <div className="flex items-center gap-2 rounded-xl bg-[#f4fafd] px-3 py-2">
            <span className="material-symbols-outlined text-[16px] text-[#325f3f]">{icon}</span>
            <div>
                <p className="text-[10px] text-tertiary">{label}</p>
                <p className="text-[12px] font-semibold text-primary">{value}</p>
            </div>
        </div>
    );
}

function ProductDetailSkeleton() {
    return (
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-12 md:py-10">
            <div className="mb-6 h-4 w-48 animate-pulse rounded bg-[#e8eae8]" />
            <div className="grid gap-8 lg:grid-cols-2">
                <div className="aspect-square animate-pulse rounded-2xl bg-[#e8eae8]" />
                <div className="flex flex-col gap-4">
                    {[200, 100, 80, 120, 48].map((w, i) => (
                        <div key={i} className={`h-6 animate-pulse rounded-xl bg-[#e8eae8]`} style={{ width: w }} />
                    ))}
                    <div className="h-12 animate-pulse rounded-2xl bg-[#e8eae8]" />
                </div>
            </div>
        </main>
    );
}
