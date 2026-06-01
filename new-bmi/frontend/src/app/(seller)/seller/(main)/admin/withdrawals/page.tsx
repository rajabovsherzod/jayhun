"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin-api";
import { qk } from "@/lib/query-keys";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { Wallet01 } from "@untitledui/icons";
import { Input } from "@/components/base/input/input";

const STATUS_OPTIONS = [
    { value: "", label: "Barchasi" },
    { value: "pending", label: "Kutilmoqda" },
    { value: "processing", label: "Jarayonda" },
    { value: "completed", label: "Bajarildi" },
    { value: "rejected", label: "Rad etildi" },
];

const fmt = (n: number | string) => new Intl.NumberFormat("uz-UZ").format(Math.round(Number(n)));

export default function AdminWithdrawalsPage() {
    const qc = useQueryClient();
    const [statusFilter, setStatusFilter] = useState("pending");
    const [noteMap, setNoteMap] = useState<Record<string, string>>({});

    const { data, isLoading } = useQuery({
        queryKey: qk.adminWithdrawals(statusFilter),
        queryFn: () => adminApi.getWithdrawals(statusFilter || undefined),
    });

    const { mutate: process, isPending: processing, variables: procVars } = useMutation({
        mutationFn: ({ id, action, note }: { id: string; action: "approve" | "reject"; note?: string }) =>
            adminApi.processWithdrawal(id, action, note),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }),
    });

    const items = data?.items ?? [];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader title="Pul chiqarish so'rovlari" subtitle={`${items.length} ta`} icon="payments" />

            <div className="flex flex-col gap-4">
                <NativeSelect
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    size="sm"
                    className="w-44"
                />

                {isLoading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <Wallet01 className="size-10 text-[#325f3f]/30" />
                        <p className="text-[14px] font-semibold text-primary">So'rov topilmadi</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {items.map((w: any) => {
                            const isPending = ["pending", "processing"].includes(w.status);
                            const isProc = processing && (procVars as any)?.id === w.id;
                            const bankDetails = typeof w.bank_details === "object" ? w.bank_details : {};

                            return (
                                <div key={w.id}
                                    className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-[15px] font-bold text-primary">
                                                {fmt(w.amount)} so'm
                                            </p>
                                            <p className="text-[12px] text-tertiary">
                                                {w.shop?.name} · {w.shop?.owner?.phone}
                                            </p>
                                            {bankDetails.card_number && (
                                                <p className="text-[12px] font-medium text-secondary mt-1">
                                                    Karta: {bankDetails.card_number}
                                                </p>
                                            )}
                                            <p className="mt-1 text-[11px] text-tertiary">
                                                {new Date(w.created_at).toLocaleDateString("uz-UZ")}
                                            </p>
                                        </div>
                                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ${
                                            w.status === "completed"
                                                ? "bg-[#e8f5e9] text-[#325f3f] ring-[#c8e6c9]"
                                                : w.status === "rejected"
                                                    ? "bg-red-50 text-red-600 ring-red-200"
                                                    : "bg-amber-50 text-amber-600 ring-amber-200"
                                        }`}>
                                            {w.status}
                                        </span>
                                    </div>

                                    {isPending && (
                                        <div className="mt-4">
                                            <div className="mb-3">
                                                <Input
                                                    size="sm"
                                                    placeholder="Izoh (ixtiyoriy)"
                                                    value={noteMap[w.id] ?? ""}
                                                    onChange={(v) => setNoteMap((m) => ({ ...m, [w.id]: v }))}
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    color="primary"
                                                    size="sm"
                                                    isLoading={isProc}
                                                    showTextWhileLoading
                                                    onClick={() => process({ id: w.id, action: "approve", note: noteMap[w.id] })}
                                                >
                                                    Tasdiqlash
                                                </Button>
                                                <Button
                                                    color="primary-destructive"
                                                    size="sm"
                                                    isLoading={isProc}
                                                    showTextWhileLoading
                                                    onClick={() => process({ id: w.id, action: "reject", note: noteMap[w.id] })}
                                                >
                                                    Rad etish
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {w.admin_note && (
                                        <p className="mt-3 text-[12px] text-secondary">Izoh: {w.admin_note}</p>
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
