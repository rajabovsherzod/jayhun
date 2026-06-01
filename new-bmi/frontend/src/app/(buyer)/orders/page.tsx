"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { buyerOrdersApi } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { PreorderBadge } from "@/components/agro/orders/preorder-badge";
import { ShoppingBag01, ChevronRight, Package, Clock } from "@untitledui/icons";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
    new:        { label: "Yangi",        color: "bg-blue-50 text-blue-700 ring-blue-200",   dot: "bg-blue-500" },
    confirmed:  { label: "Tasdiqlangan", color: "bg-indigo-50 text-indigo-700 ring-indigo-200", dot: "bg-indigo-500" },
    preparing:  { label: "Tayyorlanmoqda", color: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
    shipped:    { label: "Jo'natildi",   color: "bg-purple-50 text-purple-700 ring-purple-200", dot: "bg-purple-500" },
    delivered:  { label: "Yetkazildi",  color: "bg-teal-50 text-teal-700 ring-teal-200",    dot: "bg-teal-500" },
    completed:  { label: "Yakunlandi",  color: "bg-[#e8f5e9] text-[#325f3f] ring-[#c8e6c9]", dot: "bg-[#325f3f]" },
    cancelled:  { label: "Bekor qilindi", color: "bg-red-50 text-red-600 ring-red-200",    dot: "bg-red-500" },
    disputed:   { label: "Shikoyat",    color: "bg-orange-50 text-orange-700 ring-orange-200", dot: "bg-orange-500" },
};

const TABS = [
    { value: "",           label: "Hammasi" },
    { value: "new",        label: "Yangi" },
    { value: "confirmed",  label: "Tasdiqlangan" },
    { value: "preparing",  label: "Tayyorlanmoqda" },
    { value: "shipped",    label: "Jo'natildi" },
    { value: "delivered",  label: "Yetkazildi" },
    { value: "completed",  label: "Yakunlandi" },
    { value: "cancelled",  label: "Bekor qilindi" },
];

const PAYMENT_LABELS: Record<string, string> = {
    cash: "Naqd pul", card: "Karta (POS)", click: "Click", payme: "Payme", uzcard: "Uzcard",
};

const DELIVERY_LABELS: Record<string, string> = {
    seller_delivery: "Savdogar yetkazadi",
    platform_delivery: "Platforma yetkazadi",
    pickup: "O'zi olib ketadi",
};

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Hozirgina";
    if (m < 60) return `${m} daqiqa oldin`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} soat oldin`;
    const d = Math.floor(h / 24);
    if (d < 30) return `${d} kun oldin`;
    return new Date(dateStr).toLocaleDateString("uz-UZ");
}

export default function BuyerOrdersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";
    const [activeTab, setActiveTab] = useState("");

    const { data, isLoading } = useQuery({
        queryKey: ["buyer-orders", activeTab],
        queryFn: () => buyerOrdersApi.getOrders({ status: activeTab || undefined, limit: 50 }),
        enabled: isBuyer,
    });

    if (status !== "loading" && !isBuyer) {
        router.replace("/auth");
        return null;
    }

    const orders = data?.items ?? [];

    return (
        <main className="mx-auto w-full max-w-[860px] px-4 py-6 md:px-8 md:py-10">
            <h1 className="mb-6 text-[22px] font-bold text-primary">Buyurtmalarim</h1>

            {/* Tabs */}
            <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1.5">
                {TABS.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => setActiveTab(tab.value)}
                        className={`shrink-0 rounded-xl px-4 py-2 text-[12px] font-semibold transition-all ${
                            activeTab === tab.value
                                ? "bg-[#325f3f] text-white shadow-sm"
                                : "bg-white text-secondary ring-1 ring-[#c1c9bf]/40 hover:ring-[#325f3f]/40 hover:text-primary"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {(status === "loading" || isLoading) && (
                <div className="flex flex-col gap-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
            )}

            {/* Empty */}
            {!isLoading && orders.length === 0 && (
                <div className="flex flex-col items-center gap-5 rounded-2xl bg-white py-24 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <div className="flex size-20 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                        <ShoppingBag01 className="size-10 text-[#325f3f]/40" />
                    </div>
                    <div>
                        <p className="text-[18px] font-bold text-primary">Buyurtmalar yo'q</p>
                        <p className="mt-1 text-[13px] text-tertiary">Hali birorta buyurtma bermadingiz</p>
                    </div>
                    <Button color="primary" size="lg" onClick={() => router.push("/products")}>
                        Xarid qilish
                    </Button>
                </div>
            )}

            {/* Orders list */}
            {!isLoading && orders.length > 0 && (
                <div className="flex flex-col gap-3">
                    {orders.map((order: any) => {
                        const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG["new"];
                        const total = Number(order.total_price ?? order.total ?? 0);
                        const itemCount = order.items?.length ?? order._count?.items ?? 0;

                        return (
                            <Link key={order.id} href={`/orders/${order.id}`}>
                                <div className="group flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20 transition-all hover:ring-[#325f3f]/30 hover:shadow-md">
                                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#f0f7f2]">
                                        <Package className="size-6 text-[#325f3f]/60" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-[13px] font-bold text-primary">
                                                    #{order.id.slice(-8).toUpperCase()}
                                                </p>
                                                <p className="mt-0.5 truncate text-[12px] text-secondary">
                                                    {order.shop?.name ?? "Do'kon"}
                                                    {itemCount > 0 && ` · ${itemCount} mahsulot`}
                                                </p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-[13px] font-bold text-[#325f3f]">{fmt(total)} so'm</p>
                                                <p className="mt-0.5 text-[11px] text-tertiary">{timeAgo(order.created_at)}</p>
                                            </div>
                                        </div>

                                        {order.type === "pre_order" && (
                                            <div className="mt-2">
                                                <PreorderBadge
                                                    harvestDate={order.pre_order_harvest_date}
                                                    depositPaid={order.deposit_paid}
                                                    compact
                                                />
                                            </div>
                                        )}
                                        <div className="mt-2 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${cfg.color}`}>
                                                    <span className={`size-1.5 rounded-full ${cfg.dot}`} />
                                                    {cfg.label}
                                                </span>
                                                {order.payment_method && (
                                                    <span className="text-[11px] text-tertiary">
                                                        · {PAYMENT_LABELS[order.payment_method] ?? order.payment_method}
                                                    </span>
                                                )}
                                            </div>
                                            <ChevronRight className="size-4 text-tertiary transition-transform group-hover:translate-x-0.5" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
