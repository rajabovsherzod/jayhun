"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerProductsApi, reviewsApi } from "@/lib/seller-api";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { Star01, MessageChatCircle } from "@untitledui/icons";

// ── Page ──────────────────────────────────────────────────────────────────

export default function SellerReviewsPage() {
    const [productId, setProductId] = useState("");

    const { data: productsData } = useQuery({
        queryKey: ["my-products", ""],
        queryFn: () => sellerProductsApi.getMyProducts(),
    });
    const products = productsData?.items ?? [];

    const productOptions = [
        { value: "", label: "Mahsulot tanlang…" },
        ...products.map((p: any) => ({ value: p.id, label: p.name_uz })),
    ];

    const { data: reviews = [], isLoading } = useQuery({
        queryKey: ["product-reviews", productId],
        queryFn: () => reviewsApi.getMyProductReviews(productId),
        enabled: !!productId,
    });

    const avgRating =
        reviews.length > 0
            ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
            : 0;

    const unreplied = reviews.filter((r: any) => !r.seller_reply).length;

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Sharhlar"
                subtitle={
                    productId && reviews.length > 0
                        ? `${reviews.length} ta sharh · ★ ${avgRating.toFixed(1)} · ${unreplied} ta javobsiz`
                        : "Mahsulot sharhlarini ko'ring va javob bering"
                }
                icon="star"
            />

            <div className="flex flex-col gap-5">
                {/* Product selector */}
                <div className="flex items-center gap-3">
                    <NativeSelect
                        options={productOptions}
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        size="sm"
                        className="w-72"
                    />
                </div>

                {!productId ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <Star01 className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Mahsulot tanlang</p>
                            <p className="mt-1 text-[13px] text-tertiary">Sharhlarni ko'rish uchun mahsulotni tanlang</p>
                        </div>
                    </div>
                ) : isLoading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <MessageChatCircle className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Sharhlar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">Bu mahsulotga hali sharh yozilmagan</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Stats bar */}
                        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = reviews.filter((r: any) => r.rating === star).length;
                                const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                                return (
                                    <div key={star} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-[#c1c9bf]/20">
                                        <div className="flex items-center gap-1 mb-1.5">
                                            <Star01 className="size-3 text-amber-400" />
                                            <span className="text-[13px] font-bold text-primary">{star}</span>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-[#e8eae8]">
                                            <div
                                                className="h-full rounded-full bg-amber-400 transition-all"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <p className="mt-1 text-[11px] text-tertiary">{count} ta</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Reviews list */}
                        <div className="flex flex-col gap-3">
                            {reviews.map((review: any) => (
                                <ReviewCard key={review.id} review={review} />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// ── Review Card ───────────────────────────────────────────────────────────

function ReviewCard({ review: r }: { review: any }) {
    const [replying, setReplying] = useState(false);
    const [replyText, setReplyText] = useState("");
    const qc = useQueryClient();

    const { mutate: sendReply, isPending } = useMutation({
        mutationFn: () => reviewsApi.reply(r.id, replyText.trim()),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["product-reviews"] });
            setReplying(false);
            setReplyText("");
        },
    });

    const initials = r.user?.full_name
        ? r.user.full_name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()
        : "?";

    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
            {/* User + rating */}
            <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#325f3f] text-[12px] font-bold text-white">
                        {initials}
                    </div>
                    <div>
                        <p className="text-[13px] font-bold text-primary">
                            {r.user?.full_name ?? "Anonim"}
                        </p>
                        <p className="text-[11px] text-tertiary">
                            {new Date(r.created_at).toLocaleDateString("uz-UZ", {
                                day: "2-digit", month: "short", year: "numeric",
                            })}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Star01
                            key={i}
                            className={`size-3.5 ${i < r.rating ? "text-amber-400" : "text-[#e8eae8]"}`}
                        />
                    ))}
                    <span className="ml-1 text-[12px] font-semibold text-primary">{r.rating}/5</span>
                </div>
            </div>

            {/* Comment */}
            {r.comment && (
                <p className="mb-3 text-[13px] text-secondary leading-relaxed">{r.comment}</p>
            )}

            {/* Seller reply — already exists */}
            {r.seller_reply && (
                <div className="mb-3 rounded-xl bg-[#f0f7f2] p-3 ring-1 ring-[#c8e6c9]">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#325f3f]">Sizning javobingiz</p>
                    <p className="text-[12px] text-primary leading-relaxed">{r.seller_reply}</p>
                </div>
            )}

            {/* Reply action */}
            {!r.seller_reply && !replying && (
                <button
                    onClick={() => setReplying(true)}
                    className="flex items-center gap-1.5 text-[12px] font-semibold text-[#325f3f] transition-colors hover:text-[#225031]"
                >
                    <MessageChatCircle className="size-3.5" />
                    Javob yozish
                </button>
            )}

            {replying && (
                <div className="border-t border-[#f0eded] pt-3">
                    <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={3}
                        placeholder="Sharhga javobingizni yozing…"
                        className="mb-2.5 w-full resize-none rounded-xl border border-[#c1c9bf]/40 bg-[#f9fafb] px-3.5 py-2.5 text-[13px] text-primary placeholder:text-tertiary focus:border-[#325f3f] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#325f3f]/20"
                    />
                    <div className="flex gap-2">
                        <Button
                            color="primary"
                            size="sm"
                            isDisabled={replyText.trim().length < 3 || isPending}
                            isLoading={isPending}
                            showTextWhileLoading
                            onClick={() => sendReply()}
                        >
                            Yuborish
                        </Button>
                        <Button
                            color="secondary"
                            size="sm"
                            onClick={() => { setReplying(false); setReplyText(""); }}
                        >
                            Bekor
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
