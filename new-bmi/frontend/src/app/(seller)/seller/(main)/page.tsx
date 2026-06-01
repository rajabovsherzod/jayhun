"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { analyticsApi, shopApi } from "@/lib/seller-api";
import { StatsCards } from "@/components/agro/seller/dashboard/stats-cards";
import { LowStockAlert } from "@/components/agro/seller/dashboard/low-stock-alert";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Plus } from "@untitledui/icons";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export default function SellerDashboardPage() {
    const router = useRouter();

    const { data: shop } = useQuery({
        queryKey: ["my-shop"],
        queryFn: shopApi.getMyShop,
        staleTime: 60_000,
    });

    const { data: dashboard, isLoading: dashLoading } = useQuery({
        queryKey: ["seller-dashboard"],
        queryFn: analyticsApi.dashboard,
        enabled: shop?.status === "active",
    });

    if (dashLoading) {
        return (
            <div className="flex flex-col gap-6">
                <div className="h-24 animate-pulse rounded-2xl bg-[#e8eae8]" />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
                <div className="h-48 animate-pulse rounded-2xl bg-[#e8eae8]" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Dashboard"
                subtitle={shop?.name ? `${shop.name} · Xush kelibsiz!` : "Xush kelibsiz!"}
                icon="bar_chart"
                action={
                    <Button color="primary" size="sm" iconLeading={Plus} onClick={() => router.push("/seller/products/new")}>
                        Mahsulot qo'shish
                    </Button>
                }
            />

            <div className="flex flex-col gap-5">
                {/* Stats */}
                {dashboard && <StatsCards data={dashboard} />}

                {/* Month revenue card */}
                {dashboard?.month && (
                    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wide text-tertiary">30 kunlik daromad</p>
                                <p className="mt-1 text-[22px] font-bold text-[#325f3f]">
                                    {fmt(Number(dashboard.month.revenue))} so'm
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[11px] text-tertiary">Buyurtmalar</p>
                                <p className="text-[18px] font-bold text-primary">{dashboard.month.orders} ta</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Low stock alert */}
                {!!dashboard?.lowStockProducts?.length && (
                    <LowStockAlert items={dashboard.lowStockProducts} />
                )}

                {/* Expiring products */}
                {!!dashboard?.expiringProducts?.length && (
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <span className="material-symbols-outlined icon-fill text-[18px] text-red-600">schedule</span>
                            <h3 className="text-[14px] font-bold text-red-700">Muddati tugayotgan mahsulotlar</h3>
                        </div>
                        <div className="flex flex-col gap-2">
                            {dashboard.expiringProducts.map((p) => {
                                const days = p.expiry_date
                                    ? Math.ceil((new Date(p.expiry_date).getTime() - Date.now()) / 86400000)
                                    : null;
                                return (
                                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5">
                                        <span className="text-[13px] font-medium text-primary line-clamp-1">{p.name_uz}</span>
                                        <span className="shrink-0 text-[12px] font-bold text-red-600">
                                            {days !== null ? (days <= 0 ? "Bugun tugaydi!" : `${days} kun qoldi`) : "—"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                        <Link href="/seller/products" className="mt-3 block text-center text-[12px] font-semibold text-red-600 hover:text-red-700">
                            Mahsulotlarni yangilash →
                        </Link>
                    </div>
                )}

                {/* Top products */}
                {!!dashboard?.topProducts?.length && (
                    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <h3 className="mb-4 text-[14px] font-bold text-primary">Oylik eng ko'p sotilganlar</h3>
                        <div className="flex flex-col gap-2">
                            {dashboard.topProducts.map((p, i) => (
                                <div key={p.product_id} className="flex items-center justify-between rounded-xl bg-[#f4fafd] px-4 py-2.5">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#325f3f]/10 text-[11px] font-bold text-[#325f3f]">
                                            {i + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-[13px] font-medium text-primary">{p.name_uz}</p>
                                            <p className="text-[11px] text-tertiary">{p.total_qty} dona sotildi</p>
                                        </div>
                                    </div>
                                    <span className="ml-3 shrink-0 text-[13px] font-bold text-[#325f3f]">
                                        {fmt(p.total_revenue)} so'm
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quick links when no data yet */}
                {!dashboard && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {[
                            { href: "/seller/products/new", icon: "add_box",      label: "Mahsulot qo'shish", color: "bg-[#cbfed4] text-[#325f3f]" },
                            { href: "/seller/orders",       icon: "shopping_bag", label: "Buyurtmalar",        color: "bg-blue-50 text-blue-700" },
                            { href: "/seller/shop",         icon: "store",        label: "Do'kon sozlash",     color: "bg-orange-50 text-orange-700" },
                        ].map(({ href, icon, label, color }) => (
                            <Link
                                key={href}
                                href={href}
                                className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20 transition-all hover:ring-[#325f3f]/20"
                            >
                                <div className={`flex size-10 items-center justify-center rounded-xl ${color}`}>
                                    <span className="material-symbols-outlined icon-fill text-[22px]">{icon}</span>
                                </div>
                                <span className="text-[13px] font-semibold text-primary">{label}</span>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
