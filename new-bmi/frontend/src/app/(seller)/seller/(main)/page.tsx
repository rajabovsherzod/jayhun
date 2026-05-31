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
                <div className="h-8 w-48 animate-pulse rounded-xl bg-[#e8eae8]" />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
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

            <div className="flex flex-col gap-6">
            {/* Stats */}
            {dashboard && <StatsCards data={dashboard} />}

            {/* Low stock alert */}
            {!!dashboard?.lowStockProducts.length && (
                <LowStockAlert items={dashboard.lowStockProducts} />
            )}

            {/* Top products */}
            {!!dashboard?.topProducts.length && (
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <h3 className="mb-4 text-[14px] font-bold text-primary">Oylik eng ko'p sotilganlar</h3>
                    <div className="flex flex-col gap-2">
                        {dashboard.topProducts.map((p, i) => (
                            <div key={i} className="flex items-center justify-between rounded-xl bg-[#f4fafd] px-4 py-2.5">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-[#325f3f]/10 text-[11px] font-bold text-[#325f3f]">
                                        {i + 1}
                                    </span>
                                    <span className="line-clamp-1 text-[13px] font-medium text-primary">
                                        {(p as any).product?.name_uz ?? "—"}
                                    </span>
                                </div>
                                <span className="shrink-0 text-[12px] font-semibold text-[#325f3f]">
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
