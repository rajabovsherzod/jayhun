"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { buyerOrdersApi, buyerReviewsApi } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { PreorderBadge } from "@/components/agro/orders/preorder-badge";
import { ComplaintForm } from "@/components/agro/complaints/complaint-form";
import { ArrowLeft, CheckCircle, Package, Star01, AlertCircle, NavigationPointer01 } from "@untitledui/icons";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string; step: number }> = {
    new:       { label: "Yangi",           color: "text-blue-600",    dot: "bg-blue-500",    step: 0 },
    confirmed: { label: "Tasdiqlangan",    color: "text-indigo-600",  dot: "bg-indigo-500",  step: 1 },
    preparing: { label: "Tayyorlanmoqda",  color: "text-amber-600",   dot: "bg-amber-500",   step: 2 },
    shipped:   { label: "Jo'natildi",      color: "text-purple-600",  dot: "bg-purple-500",  step: 3 },
    delivered: { label: "Yetkazildi",      color: "text-teal-600",    dot: "bg-teal-500",    step: 4 },
    completed: { label: "Yakunlandi",      color: "text-[#325f3f]",   dot: "bg-[#325f3f]",   step: 5 },
    cancelled: { label: "Bekor qilindi",   color: "text-red-600",     dot: "bg-red-500",     step: -1 },
    disputed:  { label: "Shikoyat",        color: "text-orange-600",  dot: "bg-orange-500",  step: -1 },
};

const STATUS_STEPS = [
    { key: "new",       label: "Buyurtma berildi" },
    { key: "confirmed", label: "Tasdiqlandi" },
    { key: "preparing", label: "Tayyorlanmoqda" },
    { key: "shipped",   label: "Jo'natildi" },
    { key: "delivered", label: "Yetkazildi" },
    { key: "completed", label: "Yakunlandi" },
];

const PAYMENT_LABELS: Record<string, string> = {
    cash: "Naqd pul", card: "Karta (POS)", click: "Click", payme: "Payme", uzcard: "Uzcard",
};

const DELIVERY_LABELS: Record<string, string> = {
    seller_delivery: "Savdogar yetkazadi",
    platform_delivery: "Platforma yetkazadi",
    pickup: "O'zi olib ketadi",
};

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
    const [hover, setHover] = useState(0);
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
                <ButtonUtility
                    key={s}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => onChange(s)}
                    className="transition-transform hover:scale-110"
                >
                    <Star01
                        className={`size-7 transition-colors ${
                            s <= (hover || value) ? "fill-amber-400 text-amber-400" : "text-[#c1c9bf]"
                        }`}
                    />
                </ButtonUtility>
            ))}
        </div>
    );
}

export default function OrderDetailPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();
    const qc = useQueryClient();
    const id = params.id as string;
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";

    const [cancelReason, setCancelReason] = useState("");
    const [showCancel, setShowCancel] = useState(false);
    const [showComplaint, setShowComplaint] = useState(false);
    const [reviewItem, setReviewItem] = useState<{ productId: string; name: string } | null>(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [reviewSuccess, setReviewSuccess] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const { data: order, isLoading } = useQuery({
        queryKey: ["buyer-order", id],
        queryFn: () => buyerOrdersApi.getOne(id),
        enabled: isBuyer && !!id,
    });

    const { data: history } = useQuery({
        queryKey: ["buyer-order-history", id],
        queryFn: () => buyerOrdersApi.getHistory(id),
        enabled: isBuyer && !!id,
    });

    const { mutate: completeOrder, isPending: completing } = useMutation({
        mutationFn: () => buyerOrdersApi.complete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["buyer-order", id] });
            qc.invalidateQueries({ queryKey: ["buyer-orders"] });
        },
        onError: (e: any) => setActionError(e?.response?.data?.message ?? "Xato yuz berdi"),
    });

    const { mutate: cancelOrder, isPending: cancelling } = useMutation({
        mutationFn: () => buyerOrdersApi.cancel(id, cancelReason || "Buyurtmani bekor qilish"),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["buyer-order", id] });
            qc.invalidateQueries({ queryKey: ["buyer-orders"] });
            setShowCancel(false);
        },
        onError: (e: any) => setActionError(e?.response?.data?.message ?? "Xato yuz berdi"),
    });

    const { mutate: submitReview, isPending: reviewPending } = useMutation({
        mutationFn: () =>
            buyerReviewsApi.create({
                order_id: id,
                product_id: reviewItem!.productId,
                rating: reviewRating,
                comment: reviewComment.trim() || undefined,
            }),
        onSuccess: () => {
            setReviewSuccess(true);
            setReviewItem(null);
            setReviewComment("");
            setReviewRating(5);
        },
        onError: (e: any) => setActionError(e?.response?.data?.message ?? "Sharh qo'shishda xato"),
    });

    if (status !== "loading" && !isBuyer) {
        router.replace("/auth");
        return null;
    }

    if (status === "loading" || isLoading) {
        return (
            <main className="mx-auto max-w-[860px] px-4 py-6 md:px-8 md:py-10">
                <div className="mb-6 h-8 w-48 animate-pulse rounded-xl bg-[#e8eae8]" />
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="mb-4 h-32 animate-pulse rounded-2xl bg-[#e8eae8]" />
                ))}
            </main>
        );
    }

    if (!order) {
        return (
            <main className="mx-auto flex max-w-[480px] flex-col items-center gap-5 px-4 py-20 text-center">
                <AlertCircle className="size-12 text-red-400" />
                <p className="text-[18px] font-bold text-primary">Buyurtma topilmadi</p>
                <Button color="secondary" size="md" onClick={() => router.push("/orders")}>
                    Orqaga
                </Button>
            </main>
        );
    }

    const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG["new"];
    const currentStep = cfg.step;
    const total = Number(order.total_amount ?? order.total_price ?? order.total ?? 0);
    const items: any[] = order.items ?? [];
    const address = order.delivery_address;
    const isDelivered = order.status === "delivered";
    const isCompleted = order.status === "completed";
    const isCancellable = ["new", "confirmed"].includes(order.status);
    const isPreOrder = order.type === "pre_order";
    const isShipped = order.status === "shipped";
    const hasPerishable = items.some((i: any) => i.product?.is_perishable);

    return (
        <main className="mx-auto max-w-[860px] px-4 py-6 md:px-8 md:py-10">
            {/* Back */}
            <div className="mb-5">
                <Button color="link-color" size="sm" iconLeading={ArrowLeft} onClick={() => router.push("/orders")}>
                    Buyurtmalarim
                </Button>
            </div>

            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-[20px] font-bold text-primary">
                        Buyurtma #{order.id.slice(-8).toUpperCase()}
                    </h1>
                    <p className="mt-1 text-[13px] text-tertiary">
                        {new Date(order.created_at).toLocaleDateString("uz-UZ", {
                            year: "numeric", month: "long", day: "numeric",
                            hour: "2-digit", minute: "2-digit",
                        })}
                    </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold ring-1 ${
                    order.status === "completed" ? "bg-[#e8f5e9] ring-[#c8e6c9] text-[#325f3f]" :
                    order.status === "cancelled" ? "bg-red-50 ring-red-200 text-red-600" :
                    "bg-white ring-[#c1c9bf]/30 " + cfg.color
                }`}>
                    <span className={`size-2 rounded-full ${cfg.dot}`} />
                    {cfg.label}
                </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-5">
                <div className="flex flex-col gap-5 lg:col-span-3">
                    {/* Status timeline */}
                    {currentStep >= 0 && (
                        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                            <h3 className="mb-4 text-[13px] font-bold text-primary">Buyurtma holati</h3>
                            <div className="relative">
                                <div className="absolute left-[9px] top-2 bottom-2 w-[2px] bg-[#e8eae8]" />
                                <div className="flex flex-col gap-4">
                                    {STATUS_STEPS.map((step, idx) => {
                                        const done = idx <= currentStep;
                                        const active = idx === currentStep;
                                        const histEntry = history?.find((h: any) =>
                                            h.status === step.key || h.new_status === step.key
                                        );
                                        return (
                                            <div key={step.key} className="relative flex items-start gap-3">
                                                <div className={`relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                                    done
                                                        ? "border-[#325f3f] bg-[#325f3f]"
                                                        : "border-[#c1c9bf] bg-white"
                                                }`}>
                                                    {done && (
                                                        <CheckCircle className="size-3 text-white" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className={`text-[12px] font-semibold ${done ? "text-primary" : "text-tertiary"} ${active ? "font-bold" : ""}`}>
                                                        {step.label}
                                                    </p>
                                                    {histEntry && (
                                                        <p className="text-[11px] text-tertiary">
                                                            {new Date(histEntry.created_at ?? histEntry.timestamp).toLocaleDateString("uz-UZ", {
                                                                month: "short", day: "numeric",
                                                                hour: "2-digit", minute: "2-digit",
                                                            })}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Items */}
                    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex items-center gap-2 border-b border-[#f0eded] px-5 py-3">
                            <Package className="size-4 text-[#325f3f]" />
                            <h3 className="text-[13px] font-bold text-primary">Mahsulotlar ({items.length})</h3>
                        </div>
                        <div className="flex flex-col">
                            {items.map((item: any, idx: number) => {
                                const img = item.product?.images?.[0]?.url ?? item.product_image;
                                const name = item.product?.name_uz ?? item.product_name_uz ?? "—";
                                const qty = Number(item.quantity);
                                const price = Number(item.price ?? item.unit_price ?? 0);
                                return (
                                    <div key={item.id ?? idx} className="flex items-start gap-3 border-b border-[#f0eded] p-4 last:border-0">
                                        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#f0f7f2]">
                                            {img ? (
                                                <Image src={img} alt={name} fill className="object-cover" />
                                            ) : (
                                                <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-[22px] text-[#c1c9bf]">image</span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            {item.product?.slug ? (
                                                <Link href={`/products/${item.product.slug}`}>
                                                    <p className="line-clamp-2 text-[13px] font-semibold text-primary hover:text-[#325f3f]">{name}</p>
                                                </Link>
                                            ) : (
                                                <p className="line-clamp-2 text-[13px] font-semibold text-primary">{name}</p>
                                            )}
                                            <p className="mt-0.5 text-[12px] text-tertiary">
                                                {fmt(price)} so'm × {qty}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-[13px] font-bold text-primary">{fmt(price * qty)} so'm</p>
                                            {isCompleted && (
                                                <Button
                                                    color="link-color"
                                                    size="sm"
                                                    onClick={() => {
                                                        setReviewItem({ productId: item.product_id ?? item.product?.id, name });
                                                        setReviewRating(5);
                                                        setReviewComment("");
                                                        setReviewSuccess(false);
                                                    }}
                                                >
                                                    Sharh yozish
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Review form */}
                    {reviewItem && (
                        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#325f3f]/20">
                            <h3 className="mb-3 text-[14px] font-bold text-primary">
                                "{reviewItem.name}" ga sharh
                            </h3>
                            {reviewSuccess ? (
                                <div className="flex items-center gap-2 rounded-xl bg-[#e8f5e9] p-3 text-[13px] font-semibold text-[#325f3f]">
                                    <CheckCircle className="size-4" />
                                    Sharh muvaffaqiyatli qo'shildi!
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    <StarRating value={reviewRating} onChange={setReviewRating} />
                                    <TextArea
                                        value={reviewComment}
                                        onChange={setReviewComment}
                                        rows={3}
                                        placeholder="Mahsulot haqida fikr-mulohazangiz (ixtiyoriy)…"
                                        maxLength={500}
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            color="primary"
                                            size="md"
                                            onClick={() => submitReview()}
                                            isLoading={reviewPending}
                                            showTextWhileLoading
                                        >
                                            Sharh yuborish
                                        </Button>
                                        <Button color="secondary" size="md" onClick={() => setReviewItem(null)}>
                                            Bekor
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Cancel form */}
                    {showCancel && (
                        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-red-200">
                            <h3 className="mb-3 text-[14px] font-bold text-red-600">Buyurtmani bekor qilish</h3>
                            <Input
                                label="Sabab (ixtiyoriy)"
                                placeholder="Nima uchun bekor qilyapsiz?"
                                value={cancelReason}
                                onChange={setCancelReason}
                                size="md"
                            />
                            <div className="mt-3 flex gap-2">
                                <Button
                                    color="primary-destructive"
                                    size="md"
                                    onClick={() => cancelOrder()}
                                    isLoading={cancelling}
                                    showTextWhileLoading
                                >
                                    Ha, bekor qilish
                                </Button>
                                <Button color="secondary" size="md" onClick={() => setShowCancel(false)}>
                                    Qaytish
                                </Button>
                            </div>
                        </div>
                    )}

                    {actionError && (
                        <div className="rounded-xl bg-red-50 px-3 py-2 text-[12px] font-semibold text-red-600 ring-1 ring-red-200">
                            {actionError}
                        </div>
                    )}
                </div>

                {/* Right: summary */}
                <div className="lg:col-span-2">
                    <div className="sticky top-24 flex flex-col gap-4">
                        {/* Order meta */}
                        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                            <h3 className="mb-3 text-[13px] font-bold text-primary">Buyurtma tafsilotlari</h3>
                            <div className="flex flex-col gap-2">
                                <MetaRow label="Do'kon" value={order.shop?.name ?? "—"} />
                                <MetaRow label="To'lov" value={PAYMENT_LABELS[order.payment_method] ?? order.payment_method ?? "—"} />
                                <MetaRow label="Yetkazish" value={DELIVERY_LABELS[order.delivery_type] ?? order.delivery_type ?? "—"} />
                                {address && order.delivery_type !== "pickup" && (
                                    <MetaRow
                                        label="Manzil"
                                        value={[address.region, address.district, address.street].filter(Boolean).join(", ")}
                                    />
                                )}
                                {order.notes && <MetaRow label="Izoh" value={order.notes} />}
                            </div>

                            <div className="mt-3 border-t border-[#f0eded] pt-3">
                                <div className="flex justify-between text-[13px]">
                                    <span className="text-secondary">Mahsulotlar</span>
                                    <span className="font-semibold text-primary">{fmt(total)} so'm</span>
                                </div>
                                <div className="mt-2 flex justify-between text-[15px]">
                                    <span className="font-bold text-primary">Jami</span>
                                    <span className="font-bold text-[#325f3f]">{fmt(total)} so'm</span>
                                </div>
                            </div>
                        </div>

                        {/* Pre-order info */}
                        {isPreOrder && (
                            <PreorderBadge
                                harvestDate={order.pre_order_harvest_date}
                                depositAmount={order.deposit_amount}
                                depositPaid={order.deposit_paid}
                                remainingAmount={order.remaining_amount}
                            />
                        )}

                        {/* Perishable spoilage eslatma */}
                        {hasPerishable && isDelivered && (
                            <div className="rounded-xl bg-orange-50 px-3 py-2.5 ring-1 ring-orange-100">
                                <p className="text-[12px] font-semibold text-orange-700">
                                    🍅 Tez buziladigan mahsulot — yetkazilgandan 24 soat ichida tekshiring
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                            {isDelivered && (
                                <Button
                                    color="primary"
                                    size="lg"
                                    onClick={() => { setActionError(null); completeOrder(); }}
                                    isLoading={completing}
                                    showTextWhileLoading
                                    className="w-full"
                                >
                                    Qabul qildim (yakunlash)
                                </Button>
                            )}
                            {isShipped && (
                                <Button
                                    color="secondary"
                                    size="md"
                                    iconLeading={NavigationPointer01}
                                    onClick={() => router.push(`/orders/${order.id}/tracking`)}
                                    className="w-full"
                                >
                                    Yetkazishni kuzatish
                                </Button>
                            )}
                            {isCancellable && !showCancel && (
                                <Button
                                    color="secondary"
                                    size="md"
                                    onClick={() => setShowCancel(true)}
                                    className="w-full"
                                >
                                    Bekor qilish
                                </Button>
                            )}
                            {(isDelivered || isCompleted) && !showComplaint && (
                                <Button
                                    color="tertiary"
                                    size="md"
                                    iconLeading={AlertCircle}
                                    onClick={() => setShowComplaint(true)}
                                    className="w-full"
                                >
                                    Shikoyat berish
                                </Button>
                            )}
                            <Button
                                color="secondary"
                                size="md"
                                onClick={() => router.push("/orders")}
                                className="w-full"
                            >
                                Barcha buyurtmalar
                            </Button>
                        </div>

                        {/* Complaint form */}
                        {showComplaint && (
                            <ComplaintForm
                                orderId={order.id}
                                isPerishable={hasPerishable}
                                onSuccess={() => setShowComplaint(false)}
                                onCancel={() => setShowComplaint(false)}
                            />
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}

function MetaRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex gap-2 text-[12px]">
            <span className="w-[90px] shrink-0 text-tertiary">{label}:</span>
            <span className="font-semibold text-secondary">{value}</span>
        </div>
    );
}
