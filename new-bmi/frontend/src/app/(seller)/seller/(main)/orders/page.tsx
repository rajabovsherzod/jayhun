"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerOrdersApi } from "@/lib/seller-api";
import { NativeSelect } from "@/components/base/select/select-native";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";
import { OrderTypeTabs } from "@/components/agro/seller/orders/order-type-tabs";
import { OrderStatusBadge, STATUS_CFG } from "@/components/agro/seller/orders/order-status-badge";
import { CheckCircle, ShoppingBag01 } from "@untitledui/icons";

// ── Constants ─────────────────────────────────────────────────────────────

type StatusKey = "new" | "pre_order" | "confirmed" | "preparing" | "shipped" | "delivered" | "completed" | "cancelled";

const STATUS_OPTIONS = [
    { value: "",           label: "Barcha statuslar" },
    { value: "new",        label: "Yangi" },
    { value: "pre_order",  label: "🌱 Oldindan" },
    { value: "confirmed",  label: "Tasdiqlangan" },
    { value: "preparing",  label: "Tayyorlanmoqda" },
    { value: "shipped",    label: "Jo'natildi" },
    { value: "delivered",  label: "Yetkazildi" },
    { value: "completed",  label: "Yakunlangan" },
    { value: "cancelled",  label: "Bekor qilingan" },
];

const PAYMENT_LABELS: Record<string, string> = {
    cash: "Naqd",
    card: "Karta",
    online: "Online",
    wallet: "Hamyon",
};

const DELIVERY_LABELS: Record<string, string> = {
    pickup: "O'zi oladi",
    delivery: "Yetkazib berish",
};

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

// ── Page ──────────────────────────────────────────────────────────────────

export default function SellerOrdersPage() {
    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState<"" | "pre_order">("");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const qc = useQueryClient();
    const router = useRouter();

    const { data, isLoading } = useQuery({
        queryKey: ["seller-orders", statusFilter, typeFilter],
        queryFn: () => sellerOrdersApi.getOrders({
            status: statusFilter || undefined,
            type: typeFilter || undefined,
        }),
    });

    const { mutate: action, isPending: acting, variables: actingVars } = useMutation({
        mutationFn: ({ id, type }: { id: string; type: "confirm" | "prepare" | "ship" }) =>
            type === "confirm" ? sellerOrdersApi.confirm(id)
            : type === "prepare" ? sellerOrdersApi.prepare(id)
            : sellerOrdersApi.ship(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["seller-orders"] }),
    });

    const orders = data?.items ?? [];

    const counts = orders.reduce<Record<string, number>>((acc, o) => {
        acc[o.status] = (acc[o.status] ?? 0) + 1;
        return acc;
    }, {});

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Buyurtmalar"
                subtitle={`${data?.total ?? 0} ta buyurtma`}
                icon="shopping_bag"
            />

            <div className="flex flex-col gap-5">
                {/* Type tabs */}
                <OrderTypeTabs activeType={typeFilter} onChange={(t) => { setTypeFilter(t); setStatusFilter(""); }} />

                {/* Stats strip */}
                {!isLoading && orders.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {(["new", "confirmed", "preparing", "shipped"] as StatusKey[]).map((s) => (
                            <button
                                key={s}
                                onClick={() => setStatusFilter(statusFilter === s ? "" : s)}
                                className={`rounded-xl p-3 text-left ring-1 transition-all ${
                                    statusFilter === s
                                        ? "bg-[#325f3f] ring-[#325f3f]"
                                        : "bg-white ring-[#c1c9bf]/20 hover:ring-[#325f3f]/30"
                                }`}
                            >
                                <p className={`text-[22px] font-bold ${statusFilter === s ? "text-white" : "text-primary"}`}>
                                    {counts[s] ?? 0}
                                </p>
                                <p className={`text-[11px] font-medium ${statusFilter === s ? "text-white/80" : "text-tertiary"}`}>
                                    {STATUS_CFG[s].label}
                                </p>
                            </button>
                        ))}
                    </div>
                )}

                {/* Filter row */}
                <div className="flex items-center gap-3">
                    <NativeSelect
                        options={STATUS_OPTIONS}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        size="sm"
                        className="w-52"
                    />
                    {statusFilter && (
                        <button
                            onClick={() => setStatusFilter("")}
                            className="text-[12px] text-tertiary transition-colors hover:text-primary"
                        >
                            Tozalash ×
                        </button>
                    )}
                </div>

                {/* List */}
                {isLoading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <ShoppingBag01 className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Buyurtmalar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">
                                {statusFilter ? "Bu status uchun buyurtma topilmadi" : "Hali buyurtma kelmagan"}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {orders.map((order) => (
                            <OrderCard
                                key={order.id}
                                order={order}
                                expanded={expandedId === order.id}
                                onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
                                onAction={(type) => action({ id: order.id, type })}
                                acting={acting && (actingVars as any)?.id === order.id}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Order Card ────────────────────────────────────────────────────────────

function OrderCard({
    order,
    expanded,
    onToggle,
    onAction,
    acting,
}: {
    order: any;
    expanded: boolean;
    onToggle: () => void;
    onAction: (type: "confirm" | "prepare" | "ship") => void;
    acting: boolean;
}) {
    const cfg = STATUS_CFG[order.status as StatusKey] ?? {
        label: order.status,
        dot: "bg-gray-400",
        badge: "bg-gray-100 text-gray-600 ring-gray-200",
    };

    const nextAction: { type: "confirm" | "prepare" | "ship"; label: string } | null =
        order.status === "new"       ? { type: "confirm", label: "Tasdiqlash" }
        : order.status === "confirmed" ? { type: "prepare", label: "Tayyorlashni boshlash" }
        : order.status === "preparing" ? { type: "ship",    label: "Jo'natildi deb belgilash" }
        : null;

    const date = new Date(order.created_at);
    const dateStr = date.toLocaleDateString("uz-UZ", { day: "2-digit", month: "short", year: "numeric" });
    const timeStr = date.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });

    return (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 transition-all">
            {/* Header row — always visible */}
            <button
                onClick={onToggle}
                className="w-full p-4 text-left transition-colors hover:bg-[#f9fafb] sm:p-5"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className={`size-2 shrink-0 rounded-full ${cfg.dot}`} />
                            <span className="text-[13px] font-bold text-primary truncate">
                                {order.order_number ?? `#${order.id.slice(0, 8)}`}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${cfg.badge}`}>
                                {cfg.label}
                            </span>
                        </div>
                        <p className="pl-4 text-[12px] text-secondary truncate">
                            {order.buyer?.full_name ?? order.buyer?.phone ?? "Xaridor"}
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                        <p className="text-[15px] font-bold text-[#325f3f]">{fmt(order.total_amount)} so'm</p>
                        <p className="text-[11px] text-tertiary">{dateStr} · {timeStr}</p>
                    </div>
                </div>

                {/* Items preview — collapsed */}
                {!expanded && (
                    <p className="mt-2 truncate pl-4 text-[11px] text-tertiary">
                        {(order.items as any[]).map((i: any) =>
                            `${i.product_name_snapshot ?? i.product?.name_uz} ×${i.quantity}`
                        ).join(" · ")}
                    </p>
                )}
            </button>

            {/* Expanded detail */}
            {expanded && (
                <div className="border-t border-[#f0eded] px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
                    {/* Items table */}
                    <div className="mb-4 rounded-xl bg-[#f4fafd] p-3">
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-tertiary">Mahsulotlar</p>
                        <div className="flex flex-col gap-2">
                            {(order.items as any[]).map((item: any, i: number) => (
                                <div key={i} className="flex items-center justify-between gap-2">
                                    <p className="text-[13px] text-primary">
                                        {item.product_name_snapshot ?? item.product?.name_uz}
                                        <span className="ml-1 text-tertiary">× {item.quantity}</span>
                                    </p>
                                    <p className="text-[13px] font-semibold text-primary whitespace-nowrap">
                                        {fmt(item.total_price)} so'm
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-2 border-t border-[#e0e8e0] pt-2 flex justify-between">
                            <span className="text-[12px] text-tertiary">Jami</span>
                            <span className="text-[13px] font-bold text-[#325f3f]">{fmt(order.total_amount)} so'm</span>
                        </div>
                    </div>

                    {/* Meta info */}
                    <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <MetaItem label="To'lov" value={PAYMENT_LABELS[order.payment_method] ?? order.payment_method} />
                        <MetaItem label="Yetkazish" value={DELIVERY_LABELS[order.delivery_type] ?? order.delivery_type} />
                        <MetaItem
                            label="To'lov holati"
                            value={order.payment_status === "paid" ? "To'langan" : "Kutilmoqda"}
                            highlight={order.payment_status === "paid"}
                        />
                        {order.delivery_address && (
                            <div className="col-span-2 sm:col-span-3">
                                <MetaItem label="Manzil" value={
                                    typeof order.delivery_address === "object"
                                        ? [order.delivery_address.street, order.delivery_address.district, order.delivery_address.region].filter(Boolean).join(", ")
                                        : String(order.delivery_address)
                                } />
                            </div>
                        )}
                        {order.notes && (
                            <div className="col-span-2 sm:col-span-3">
                                <MetaItem label="Izoh" value={order.notes} />
                            </div>
                        )}
                    </div>

                    {/* Status history or action */}
                    {nextAction && (
                        <div className="flex items-center gap-3">
                            <Button
                                color="primary"
                                size="sm"
                                isLoading={acting}
                                showTextWhileLoading
                                onClick={() => onAction(nextAction.type)}
                            >
                                {nextAction.label}
                            </Button>
                            <StatusFlowHint status={order.status} />
                        </div>
                    )}

                    {(order.status === "delivered" || order.status === "completed") && (
                        <div className="flex items-center gap-2 rounded-xl bg-[#e8f5e9] px-3 py-2">
                            <CheckCircle className="size-4 text-[#325f3f]" />
                            <span className="text-[12px] font-semibold text-[#225031]">
                                {order.status === "completed" ? "Buyurtma yakunlangan" : "Yetkazib berildi, xaridor tasdiqlashini kuting"}
                            </span>
                        </div>
                    )}

                    {order.status === "cancelled" && (
                        <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2">
                            <span className="material-symbols-outlined text-[16px] text-red-500">cancel</span>
                            <span className="text-[12px] font-semibold text-red-600">Buyurtma bekor qilingan</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function MetaItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-tertiary">{label}</p>
            <p className={`mt-0.5 text-[12px] font-semibold ${highlight ? "text-[#325f3f]" : "text-primary"}`}>{value}</p>
        </div>
    );
}

function StatusFlowHint({ status }: { status: string }) {
    const flow: Record<string, string> = {
        new:       "Yangi → Tasdiqlash",
        confirmed: "Tasdiqlangan → Tayyorlash",
        preparing: "Tayyorlanmoqda → Jo'natish",
    };
    const hint = flow[status];
    if (!hint) return null;
    return <p className="text-[11px] text-tertiary">{hint}</p>;
}
