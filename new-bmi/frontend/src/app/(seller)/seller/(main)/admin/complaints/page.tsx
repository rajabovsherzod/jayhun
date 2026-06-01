"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin-api";
import { qk } from "@/lib/query-keys";
import { PageHeader } from "@/components/agro/seller/page-header";
import { RefundDecisionForm } from "@/components/agro/admin/refund-decision-form";
import { NativeSelect } from "@/components/base/select/select-native";
import { AlertCircle } from "@untitledui/icons";

const STATUS_OPTIONS = [
    { value: "", label: "Barchasi" },
    { value: "open", label: "Ochiq" },
    { value: "seller_responded", label: "Javob berilgan" },
    { value: "disputed", label: "Bahsli" },
    { value: "refund_agreed", label: "Qaytarishga rozi" },
    { value: "refund_approved", label: "Qaytarildi" },
    { value: "closed_no_refund", label: "Yopildi (yoq)" },
    { value: "closed", label: "Yopildi" },
];

const COMPLAINT_TYPE_LABELS: Record<string, string> = {
    product_quality: "Sifat muammosi",
    wrong_product: "Noto'g'ri mahsulot",
    wrong_quantity: "Noto'g'ri miqdor",
    not_delivered: "Yetkazilmagan",
    late_delivery: "Kech yetkazilgan",
    payment_issue: "To'lov muammosi",
    seller_fraud: "Firibgarlik",
};

function fmt(n: number | string) {
    return new Intl.NumberFormat("uz-UZ").format(Math.round(Number(n)));
}

export default function AdminComplaintsPage() {
    const qc = useQueryClient();
    const [statusFilter, setStatusFilter] = useState("");
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const { data: complaints = [], isLoading } = useQuery({
        queryKey: qk.adminComplaints(statusFilter),
        queryFn: () => adminApi.getComplaints(statusFilter || undefined),
    });

    const { mutate: resolve, isPending: resolving } = useMutation({
        mutationFn: ({ id, dto }: { id: string; dto: any }) => adminApi.resolveComplaint(id, dto),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["admin-complaints"] });
            setExpandedId(null);
        },
    });

    const active = ["open", "seller_responded", "disputed", "refund_agreed"];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader title="Shikoyatlar (Moderator)" subtitle={`${complaints.length} ta`} icon="gavel" />

            <div className="flex flex-col gap-4">
                <NativeSelect
                    options={STATUS_OPTIONS}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    size="sm"
                    className="w-52"
                />

                {isLoading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : complaints.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <AlertCircle className="size-10 text-[#325f3f]/30" />
                        <p className="text-[14px] font-semibold text-primary">Shikoyat topilmadi</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {complaints.map((c: any) => (
                            <div key={c.id} className="rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 overflow-hidden">
                                {/* Header */}
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                                    onKeyDown={(e) => e.key === "Enter" && setExpandedId(expandedId === c.id ? null : c.id)}
                                    className="w-full cursor-pointer p-4 text-left hover:bg-[#f9fafb]">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-[13px] font-bold text-primary">
                                                {COMPLAINT_TYPE_LABELS[c.type] ?? c.type}
                                            </p>
                                            <p className="text-[12px] text-tertiary">
                                                {c.buyer?.full_name ?? c.buyer?.phone} · {c.order?.shop?.name}
                                            </p>
                                            <p className="text-[11px] text-tertiary">
                                                #{c.order?.order_number ?? c.order_id?.slice(0, 8)}
                                            </p>
                                        </div>
                                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ${
                                            active.includes(c.status)
                                                ? "bg-orange-50 text-orange-600 ring-orange-200"
                                                : c.status === "refund_approved"
                                                    ? "bg-[#e8f5e9] text-[#325f3f] ring-[#c8e6c9]"
                                                    : "bg-gray-100 text-gray-500 ring-gray-200"
                                        }`}>
                                            {c.status}
                                        </span>
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-[12px] text-secondary">{c.description}</p>
                                </div>

                                {/* Expanded */}
                                {expandedId === c.id && (
                                    <div className="border-t border-[#f0eded] p-4">
                                        {/* Seller response */}
                                        {c.seller_response && (
                                            <div className="mb-3 rounded-xl bg-[#f4fafd] p-3">
                                                <p className="text-[11px] font-bold uppercase text-tertiary mb-1">Sotuvchi javobi</p>
                                                <p className="text-[12px] text-primary">{c.seller_response}</p>
                                            </div>
                                        )}

                                        {/* Evidences */}
                                        {c.evidences?.length > 0 && (
                                            <div className="mb-3">
                                                <p className="mb-2 text-[11px] font-bold uppercase text-tertiary">Dalillar</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {c.evidences.map((ev: any) => (
                                                        <a key={ev.id} href={ev.file_url} target="_blank" rel="noreferrer"
                                                            className="overflow-hidden rounded-xl border border-[#c1c9bf]/20">
                                                            <img src={ev.file_url} alt="" className="h-20 w-20 object-cover" />
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Resolve form */}
                                        {active.includes(c.status) && (
                                            <RefundDecisionForm
                                                orderTotal={Number(c.order?.total_amount ?? 0)}
                                                isLoading={resolving}
                                                onSubmit={(dto) => resolve({ id: c.id, dto })}
                                            />
                                        )}

                                        {c.moderator_decision && (
                                            <div className="mt-3 rounded-xl bg-[#e8f5e9] p-3">
                                                <p className="text-[11px] font-bold uppercase text-tertiary mb-1">Moderator qarori</p>
                                                <p className="text-[12px] text-primary">{c.moderator_decision}</p>
                                                {c.refund_amount && (
                                                    <p className="mt-1 text-[12px] font-semibold text-[#325f3f]">
                                                        Qaytarilgan: {fmt(c.refund_amount)} so'm
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
