"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { Check, XClose } from "@untitledui/icons";

type PendingShop = {
    id: string;
    name: string;
    slug: string;
    region: string;
    district: string;
    status: string;
    created_at: string;
    owner: { id: string; phone: string; full_name?: string };
};

const STATUS_OPTIONS = [
    { value: "pending",   label: "Kutilayotgan" },
    { value: "active",    label: "Faol" },
    { value: "suspended", label: "To'xtatilgan" },
];

const STATUS_BADGE: Record<string, string> = {
    pending:   "bg-yellow-100 text-yellow-700",
    active:    "bg-[#cbfed4] text-[#225031]",
    suspended: "bg-red-100 text-red-700",
    closed:    "bg-gray-100 text-gray-600",
};
const STATUS_LABEL: Record<string, string> = {
    pending: "Kutilayotgan", active: "Faol", suspended: "To'xtatilgan", closed: "Yopilgan",
};

export default function AdminShopsPage() {
    const [statusFilter, setStatusFilter] = useState("pending");
    const qc = useQueryClient();

    const { data: shops, isLoading } = useQuery<PendingShop[]>({
        queryKey: ["admin-shops", statusFilter],
        queryFn: () =>
            api.get<{ data: PendingShop[] }>(`/shops/admin/list?status=${statusFilter}`)
               .then((r) => r.data.data),
    });

    const { mutate: changeStatus, isPending: changing, variables } = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            api.patch(`/shops/${id}/status`, { status }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-shops"] }),
    });

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Fermerlar boshqaruvi"
                subtitle="Do'konlarni ko'rib chiqish va tasdiqlash"
                icon="shield"
            />

            <div className="flex flex-col gap-5">
                {/* Filter */}
                <NativeSelect
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    size="sm"
                    className="w-48"
                />

                {/* Cards */}
                {isLoading ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-40 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : !shops?.length ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">check_circle</span>
                        <p className="text-[14px] font-semibold text-secondary">
                            {statusFilter === "pending"
                                ? "Kutilayotgan arizalar yo'q"
                                : "Do'konlar topilmadi"}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {shops.map((shop) => {
                            const isChanging = changing && variables?.id === shop.id;
                            return (
                                <div
                                    key={shop.id}
                                    className="relative flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20"
                                >
                                    {/* Status badge */}
                                    <span className={`absolute right-4 top-4 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[shop.status]}`}>
                                        {STATUS_LABEL[shop.status]}
                                    </span>

                                    {/* Shop info */}
                                    <div>
                                        <h3 className="pr-28 text-[15px] font-bold text-primary">{shop.name}</h3>
                                        <p className="mt-0.5 text-[12px] text-tertiary">
                                            {shop.region}, {shop.district}
                                        </p>
                                    </div>

                                    {/* Owner */}
                                    <div className="flex items-center gap-3 rounded-xl bg-[#f4fafd] px-4 py-3">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#325f3f]/10 text-[13px] font-bold text-[#325f3f]">
                                            {(shop.owner.full_name ?? shop.owner.phone).charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-[13px] font-semibold text-primary">
                                                {shop.owner.full_name ?? "Ism kiritilmagan"}
                                            </p>
                                            <p className="text-[11px] text-tertiary">{shop.owner.phone}</p>
                                        </div>
                                    </div>

                                    {/* Date */}
                                    <p className="text-[11px] text-tertiary">
                                        Ariza:  {new Date(shop.created_at).toLocaleDateString("uz-UZ", {
                                            day: "numeric", month: "long", year: "numeric",
                                        })}
                                    </p>

                                    {/* Actions */}
                                    {shop.status === "pending" && (
                                        <div className="flex gap-2">
                                            <Button
                                                color="primary"
                                                size="sm"
                                                iconLeading={Check}
                                                isLoading={isChanging}
                                                showTextWhileLoading
                                                onClick={() => changeStatus({ id: shop.id, status: "active" })}
                                                className="flex-1"
                                            >
                                                Tasdiqlash
                                            </Button>
                                            <Button
                                                color="secondary"
                                                size="sm"
                                                iconLeading={XClose}
                                                isLoading={isChanging}
                                                onClick={() => changeStatus({ id: shop.id, status: "suspended" })}
                                                className="flex-1"
                                            >
                                                Rad etish
                                            </Button>
                                        </div>
                                    )}

                                    {shop.status === "active" && (
                                        <Button
                                            color="secondary"
                                            size="sm"
                                            isLoading={isChanging}
                                            onClick={() => changeStatus({ id: shop.id, status: "suspended" })}
                                        >
                                            To'xtatish
                                        </Button>
                                    )}

                                    {shop.status === "suspended" && (
                                        <Button
                                            color="primary"
                                            size="sm"
                                            isLoading={isChanging}
                                            onClick={() => changeStatus({ id: shop.id, status: "active" })}
                                        >
                                            Qayta faollashtirish
                                        </Button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
