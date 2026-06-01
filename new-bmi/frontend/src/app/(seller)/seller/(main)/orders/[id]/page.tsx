"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerOrdersApi } from "@/lib/seller-api";
import { qk } from "@/lib/query-keys";
import { OrderStatusBadge } from "@/components/agro/seller/orders/order-status-badge";
import { Button } from "@/components/base/buttons/button";
import { ArrowLeft } from "@untitledui/icons";

const fmt = (n: number | string) => new Intl.NumberFormat("uz-UZ").format(Math.round(Number(n)));

const PAYMENT_LABELS: Record<string, string> = {
    cash: "Naqd", card: "Karta", click: "Click", payme: "Payme", uzcard: "UzCard",
};
const DELIVERY_LABELS: Record<string, string> = {
    pickup: "O'zi oladi", seller_delivery: "Sotuvchi yetkazadi", platform_delivery: "Platforma yetkazadi",
};

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-4 py-2 text-[13px]">
            <span className="font-medium text-tertiary">{label}</span>
            <span className="text-right font-semibold text-primary">{value}</span>
        </div>
    );
}

export default function SellerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const qc = useQueryClient();

    const { data: order, isLoading, error } = useQuery({
        queryKey: qk.sellerOrderDetail(id),
        queryFn: () => sellerOrdersApi.getOne(id),
    });

    const { mutate: changeStatus, isPending } = useMutation({
        mutationFn: (action: "confirm" | "prepare" | "ship" | "deliver") => {
            if (action === "confirm") return sellerOrdersApi.confirm(id);
            if (action === "prepare") return sellerOrdersApi.prepare(id);
            if (action === "ship") return sellerOrdersApi.ship(id);
            return sellerOrdersApi.deliver(id);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.sellerOrderDetail(id) });
            qc.invalidateQueries({ queryKey: ["seller-orders"] });
        },
    });

    if (isLoading) return (
        <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#e8eae8]" />
            ))}
        </div>
    );

    if (!order) return (
        <div className="py-20 text-center text-tertiary">Buyurtma topilmadi</div>
    );

    const isPreOrder = order.type === "pre_order";
    const address = typeof order.delivery_address === "object"
        ? [order.delivery_address?.street, order.delivery_address?.district, order.delivery_address?.region].filter(Boolean).join(", ")
        : String(order.delivery_address ?? "");

    const nextAction: { action: "confirm" | "prepare" | "ship" | "deliver"; label: string } | null =
        order.status === "new" ? { action: "confirm", label: "Tasdiqlash" }
        : order.status === "pre_order" ? { action: "confirm", label: "Hosil tayyor — tasdiqlash" }
        : order.status === "confirmed" ? { action: "prepare", label: "Tayyorlashni boshlash" }
        : order.status === "preparing" ? { action: "ship", label: "Jo'natildi deb belgilash" }
        : order.status === "shipped" ? { action: "deliver", label: "Yetkazib berildi" }
        : null;

    return (
        <div className="flex flex-col gap-5">
            {/* Back */}
            <Button
                color="link-color"
                size="sm"
                iconLeading={ArrowLeft}
                onClick={() => router.push("/seller/orders")}
            >
                Buyurtmalarga qaytish
            </Button>

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                <div>
                    <p className="text-[12px] font-bold uppercase tracking-wide text-tertiary">Buyurtma</p>
                    <p className="text-[20px] font-bold text-primary">{order.order_number}</p>
                    <p className="text-[12px] text-tertiary">
                        {new Date(order.created_at).toLocaleDateString("uz-UZ", { day: "2-digit", month: "long", year: "numeric" })}
                    </p>
                </div>
                <OrderStatusBadge status={order.status} />
            </div>

            {/* Pre-order alert */}
            {isPreOrder && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-[13px] font-bold text-emerald-700">🌱 Oldindan buyurtma</p>
                    {order.pre_order_harvest_date && (
                        <p className="mt-1 text-[12px] text-emerald-600">
                            Kutilayotgan hosil sanasi: <strong>
                                {new Date(order.pre_order_harvest_date).toLocaleDateString("uz-UZ")}
                            </strong>
                        </p>
                    )}
                    <div className="mt-2 flex items-center gap-4 text-[12px]">
                        <span>Deposit: <strong className={order.deposit_paid ? "text-emerald-600" : "text-orange-600"}>
                            {order.deposit_paid ? "✅ To'langan" : "⏳ Kutilmoqda"}
                        </strong></span>
                        {order.deposit_amount && (
                            <span>({fmt(order.deposit_amount)} so'm)</span>
                        )}
                        {order.remaining_amount && order.deposit_paid && (
                            <span>Qolgan: <strong>{fmt(order.remaining_amount)} so'm</strong></span>
                        )}
                    </div>
                    {!order.deposit_paid && (
                        <p className="mt-2 text-[11px] text-orange-600">
                            ⚠️ Xaridor depositni to'lamaguncha tasdiqlash mumkin emas
                        </p>
                    )}
                </div>
            )}

            {/* Items */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-tertiary">Mahsulotlar</p>
                <div className="flex flex-col divide-y divide-[#f0eded]">
                    {(order.items ?? []).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                                {item.product?.images?.[0] && (
                                    <img src={item.product.images[0].url} alt="" className="size-12 rounded-xl object-cover shrink-0" />
                                )}
                                <div className="min-w-0">
                                    <p className="text-[13px] font-semibold text-primary truncate">{item.product_name_snapshot}</p>
                                    <p className="text-[12px] text-tertiary">× {item.quantity}</p>
                                </div>
                            </div>
                            <p className="shrink-0 text-[13px] font-bold text-primary">{fmt(item.total_price)} so'm</p>
                        </div>
                    ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#f0eded] pt-3">
                    <span className="text-[13px] font-semibold text-tertiary">Jami</span>
                    <span className="text-[16px] font-bold text-[#325f3f]">{fmt(order.total_amount)} so'm</span>
                </div>
            </div>

            {/* Order info */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-tertiary">Ma'lumotlar</p>
                <div className="divide-y divide-[#f4f4f4]">
                    <InfoRow label="Xaridor" value={order.buyer?.full_name ?? order.buyer?.phone ?? "—"} />
                    <InfoRow label="Telefon" value={order.buyer?.phone ?? "—"} />
                    <InfoRow label="To'lov" value={PAYMENT_LABELS[order.payment_method] ?? order.payment_method} />
                    <InfoRow label="To'lov holati" value={order.payment_status === "paid" ? "✅ To'langan" : "⏳ Kutilmoqda"} />
                    <InfoRow label="Yetkazish" value={DELIVERY_LABELS[order.delivery_type] ?? order.delivery_type} />
                    {address && <InfoRow label="Manzil" value={address} />}
                    {order.notes && <InfoRow label="Izoh" value={order.notes} />}
                </div>
            </div>

            {/* Action */}
            {nextAction && (
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-tertiary">Keyingi qadam</p>
                    <Button
                        color="primary"
                        size="md"
                        isLoading={isPending}
                        showTextWhileLoading
                        onClick={() => changeStatus(nextAction.action)}
                        disabled={isPreOrder && order.status === "pre_order" && !order.deposit_paid}
                    >
                        {nextAction.label}
                    </Button>
                    {isPreOrder && order.status === "pre_order" && !order.deposit_paid && (
                        <p className="mt-2 text-[12px] text-orange-600">Avval xaridor deposit to'lashi kerak</p>
                    )}
                </div>
            )}

            {["delivered", "completed"].includes(order.status) && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#e8f5e9] p-4">
                    <span className="material-symbols-outlined icon-fill text-[20px] text-[#325f3f]">check_circle</span>
                    <span className="text-[13px] font-semibold text-[#225031]">
                        {order.status === "completed" ? "Buyurtma yakunlangan" : "Yetkazib berildi"}
                    </span>
                </div>
            )}
        </div>
    );
}
