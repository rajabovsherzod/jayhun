"use client";

import type { SellerDashboard } from "@/lib/seller-api";

const fmt = (n: number) =>
    new Intl.NumberFormat("uz-UZ").format(Math.round(n));

interface StatsCardsProps {
    data: SellerDashboard;
}

type Card = { label: string; value: string; sub?: string; icon: string; color: string };

export const StatsCards = ({ data }: StatsCardsProps) => {
    const cards: Card[] = [
        {
            label: "Bugungi daromad",
            value: fmt(data.today.revenue) + " so'm",
            sub: `${data.today.orders} ta buyurtma`,
            icon: "trending_up",
            color: "bg-[#cbfed4] text-[#325f3f]",
        },
        {
            label: "Haftalik daromad",
            value: fmt(data.week.revenue) + " so'm",
            sub: `${data.week.orders} ta buyurtma`,
            icon: "calendar_today",
            color: "bg-blue-50 text-blue-700",
        },
        {
            label: "Kutayotgan buyurtmalar",
            value: String(data.pendingOrders),
            sub: "tasdiqlash kerak",
            icon: "shopping_bag",
            color: "bg-orange-50 text-orange-700",
        },
        {
            label: "Faol mahsulotlar",
            value: String(data.activeProducts),
            sub: data.wallet ? `Balans: ${fmt(Number(data.wallet.balance))} so'm` : "",
            icon: "inventory_2",
            color: "bg-purple-50 text-purple-700",
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {cards.map(({ label, value, sub, icon, color }) => (
                <div key={label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <div className={`inline-flex size-10 items-center justify-center rounded-xl ${color}`}>
                        <span className="material-symbols-outlined icon-fill text-[20px]">{icon}</span>
                    </div>
                    <p className="mt-3 truncate text-[22px] font-bold text-primary">{value}</p>
                    <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-tertiary">{label}</p>
                    {sub && <p className="mt-1 text-[11px] text-tertiary">{sub}</p>}
                </div>
            ))}
        </div>
    );
};
