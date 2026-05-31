"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { shopApi } from "@/lib/seller-api";

export function ShopGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    const { data: shop, isLoading, isError, error } = useQuery({
        queryKey: ["my-shop"],
        queryFn: shopApi.getMyShop,
        retry: 1,
        // Aggressive cache — don't re-fetch on every navigation
        staleTime: 3 * 60 * 1000,       // 3 min fresh
        gcTime: 10 * 60 * 1000,         // 10 min in memory
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,           // Use cache if available
    });

    useEffect(() => {
        if (isLoading) return;

        if (isError) {
            const status = (error as any)?.response?.status;
            if (status === 404) router.replace("/seller/onboarding");
            return;
        }

        if (!shop) return;

        if (shop.status === "pending") router.replace("/seller/pending");
    }, [shop, isLoading, isError, error, router]);

    if (isLoading) {
        return (
            <div className="flex flex-col gap-5">
                <div className="h-[88px] animate-pulse rounded-2xl bg-[#e8eae8]" />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[0,1,2,3].map(i => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
                <div className="h-48 animate-pulse rounded-2xl bg-[#e8eae8]" />
            </div>
        );
    }

    if (isError) {
        const status = (error as any)?.response?.status;
        if (status === 404) return null;
        return (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
                <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">wifi_off</span>
                <div>
                    <p className="text-[15px] font-semibold text-primary">Ulanishda xatolik</p>
                    <p className="mt-1 text-[13px] text-tertiary">Sahifani yangilang.</p>
                </div>
                <button
                    onClick={() => window.location.reload()}
                    className="rounded-xl bg-[#325f3f] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#225031] transition-colors"
                >
                    Qayta urinish
                </button>
            </div>
        );
    }

    if (!shop || shop.status !== "active") return null;

    return <>{children}</>;
}
