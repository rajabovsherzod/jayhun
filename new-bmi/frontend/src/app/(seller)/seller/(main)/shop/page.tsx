"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shopApi } from "@/lib/seller-api";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { PageHeader } from "@/components/agro/seller/page-header";

const REGIONS = [
    "Toshkent", "Toshkent viloyati", "Samarqand", "Buxoro", "Farg'ona",
    "Andijon", "Namangan", "Qashqadaryo", "Surxondaryo", "Xorazm",
    "Navoiy", "Sirdaryo", "Jizzax", "Qoraqalpog'iston",
];

const STATUS_BADGE: Record<string, string> = {
    pending:   "bg-yellow-100 text-yellow-700",
    active:    "bg-[#cbfed4] text-[#225031]",
    suspended: "bg-red-100 text-red-700",
    closed:    "bg-gray-100 text-gray-600",
};
const STATUS_LABEL: Record<string, string> = {
    pending: "Tasdiqlash kutilmoqda", active: "Faol", suspended: "To'xtatilgan", closed: "Yopilgan",
};

export default function ShopSettingsPage() {
    const qc = useQueryClient();

    const { data: shop, isLoading } = useQuery({
        queryKey: ["my-shop"],
        queryFn: shopApi.getMyShop,
    });

    const [form, setForm] = useState({ name: "", description: "", region: REGIONS[0], district: "", address: "" });

    useEffect(() => {
        if (shop) {
            setForm({
                name:        shop.name,
                description: shop.description ?? "",
                region:      shop.region,
                district:    shop.district,
                address:     shop.address,
            });
        }
    }, [shop]);

    const { mutate, isPending, isSuccess } = useMutation({
        mutationFn: () => shopApi.update(form),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["my-shop"] }),
    });

    if (isLoading) {
        return <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />;
    }

    return (
        <div className="flex flex-col gap-0 ">
            <PageHeader
                title="Do'kon sozlamalari"
                subtitle={shop ? STATUS_LABEL[shop.status] : undefined}
                icon="store"
            />

            {isSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-[#e8f5e9] px-4 py-3 text-[13px] font-semibold text-[#325f3f]">
                    <span className="material-symbols-outlined icon-fill text-[16px]">check_circle</span>
                    Ma'lumotlar saqlandi
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Basic info */}
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <h2 className="mb-5 text-[14px] font-bold text-primary">Asosiy ma'lumotlar</h2>
                    <div className="flex flex-col gap-4">
                        <Input
                            label="Do'kon nomi *"
                            value={form.name}
                            onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                            size="md"
                        />
                        <div>
                            <label className="mb-1.5 block text-[13px] font-semibold text-primary">Tavsif</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                rows={4}
                                className="w-full resize-none rounded-xl border border-[#c1c9bf]/40 bg-white px-3.5 py-2.5 text-[14px] text-primary placeholder:text-tertiary focus:border-[#325f3f] focus:outline-none focus:ring-1 focus:ring-[#325f3f]/20"
                            />
                        </div>
                    </div>
                </div>

                {/* Location */}
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <h2 className="mb-5 text-[14px] font-bold text-primary">Manzil</h2>
                    <div className="flex flex-col gap-4">
                        <NativeSelect
                            label="Viloyat *"
                            options={REGIONS.map((r) => ({ label: r, value: r }))}
                            value={form.region}
                            onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                            size="md"
                        />
                        <Input
                            label="Tuman *"
                            value={form.district}
                            onChange={(v) => setForm((f) => ({ ...f, district: v }))}
                            size="md"
                        />
                        <Input
                            label="Manzil *"
                            value={form.address}
                            onChange={(v) => setForm((f) => ({ ...f, address: v }))}
                            size="md"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-6">
                <Button
                    color="primary"
                    size="md"
                    isLoading={isPending}
                    showTextWhileLoading
                    onClick={() => mutate()}
                >
                    Saqlash
                </Button>
            </div>
        </div>
    );
}
