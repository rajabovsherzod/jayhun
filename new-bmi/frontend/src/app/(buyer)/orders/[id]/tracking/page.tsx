"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { deliveryApi } from "@/lib/buyer-api";
import { qk } from "@/lib/query-keys";
import { TrackingTimeline } from "@/components/agro/delivery/tracking-timeline";
import { Button } from "@/components/base/buttons/button";
import { ArrowLeft } from "@untitledui/icons";
import Link from "next/link";

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    const { data: tracking, isLoading } = useQuery({
        queryKey: qk.tracking(id),
        queryFn: () => deliveryApi.getTracking(id),
        refetchInterval: 15000,
    });

    return (
        <main className="mx-auto w-full max-w-lg px-4 pb-28 pt-6 md:pb-10 md:pt-8">
            <div className="mb-5 flex items-center gap-3">
                <Link href={`/orders/${id}`}>
                    <Button color="tertiary" size="sm" iconLeading={ArrowLeft} />
                </Link>
                <h1 className="text-[18px] font-bold text-primary">Yetkazish kuzatuvi</h1>
            </div>

            {isLoading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />
            ) : !tracking ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <p className="text-[14px] text-secondary">Yetkazish ma'lumotlari hali mavjud emas</p>
                    <p className="mt-1 text-[12px] text-tertiary">Buyurtma jo'natilgandan so'ng kuzatish boshlanadi</p>
                </div>
            ) : (
                <TrackingTimeline currentStatus={tracking.status} delivery={tracking} />
            )}
        </main>
    );
}
