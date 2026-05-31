"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sellerOrdersApi } from "@/lib/seller-api";
import { NativeSelect } from "@/components/base/select/select-native";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";

const STATUS_OPTIONS = [
    { value: "", label: "Barchasi" },
    { value: "new",       label: "Yangi" },
    { value: "confirmed", label: "Tasdiqlangan" },
    { value: "preparing", label: "Tayyorlanmoqda" },
    { value: "shipped",   label: "Jo'natildi" },
    { value: "delivered", label: "Yetkazildi" },
    { value: "completed", label: "Yakunlangan" },
    { value: "cancelled", label: "Bekor qilingan" },
];

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
    new:       { label: "Yangi",          className: "bg-blue-100 text-blue-700" },
    confirmed: { label: "Tasdiqlangan",   className: "bg-[#cbfed4] text-[#225031]" },
    preparing: { label: "Tayyorlanmoqda", className: "bg-yellow-100 text-yellow-700" },
    shipped:   { label: "Jo'natildi",     className: "bg-purple-100 text-purple-700" },
    delivered: { label: "Yetkazildi",     className: "bg-teal-100 text-teal-700" },
    completed: { label: "Yakunlangan",    className: "bg-[#cbfed4] text-[#225031]" },
    cancelled: { label: "Bekor qilingan", className: "bg-red-100 text-red-700" },
};

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function SellerOrdersPage() {
    const [statusFilter, setStatusFilter] = useState("");
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["seller-orders", statusFilter],
        queryFn: () => sellerOrdersApi.getOrders({ status: statusFilter || undefined }),
    });

    const { mutate: action, isPending: acting } = useMutation({
        mutationFn: ({ id, type }: { id: string; type: "confirm" | "prepare" | "ship" }) =>
            type === "confirm" ? sellerOrdersApi.confirm(id)
            : type === "prepare" ? sellerOrdersApi.prepare(id)
            : sellerOrdersApi.ship(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["seller-orders"] }),
    });

    const orders = data?.items ?? [];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Buyurtmalar"
                subtitle={`${data?.total ?? 0} ta buyurtma`}
                icon="shopping_bag"
            />
            <div className="flex flex-col gap-5">

            <NativeSelect
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="sm"
                className="w-48"
            />

            <div className="flex flex-col gap-4">
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 py-16 text-center rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">shopping_bag</span>
                        <p className="text-[14px] font-semibold text-secondary">Buyurtmalar yo'q</p>
                    </div>
                ) : (
                    orders.map((order) => {
                        const statusCfg = STATUS_LABELS[order.status] ?? { label: order.status, className: "bg-gray-100 text-gray-600" };
                        return (
                            <div key={order.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                                <div className="mb-3 flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-[13px] font-bold text-primary">
                                            {order.buyer.full_name ?? order.buyer.phone}
                                        </p>
                                        <p className="text-[11px] text-tertiary">
                                            {new Date(order.created_at).toLocaleDateString("uz-UZ")}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusCfg.className}`}>
                                            {statusCfg.label}
                                        </span>
                                        <span className="text-[14px] font-bold text-[#325f3f]">
                                            {fmt(order.total_amount)} so'm
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-4 flex flex-col gap-1">
                                    {order.items.map((item, i) => (
                                        <p key={i} className="text-[12px] text-secondary">
                                            {item.product.name_uz} × {item.quantity}
                                        </p>
                                    ))}
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    {order.status === "new" && (
                                        <Button
                                            color="primary"
                                            size="sm"
                                            isLoading={acting}
                                            showTextWhileLoading
                                            onClick={() => action({ id: order.id, type: "confirm" })}
                                        >
                                            Tasdiqlash
                                        </Button>
                                    )}
                                    {order.status === "confirmed" && (
                                        <Button
                                            color="primary"
                                            size="sm"
                                            isLoading={acting}
                                            showTextWhileLoading
                                            onClick={() => action({ id: order.id, type: "prepare" })}
                                        >
                                            Tayyorlashni boshlash
                                        </Button>
                                    )}
                                    {order.status === "preparing" && (
                                        <Button
                                            color="primary"
                                            size="sm"
                                            isLoading={acting}
                                            showTextWhileLoading
                                            onClick={() => action({ id: order.id, type: "ship" })}
                                        >
                                            Jo'natildi deb belgilash
                                        </Button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
            </div>
        </div>
    );
}
