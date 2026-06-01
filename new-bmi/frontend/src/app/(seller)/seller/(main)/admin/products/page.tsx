"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin-api";
import { qk } from "@/lib/query-keys";
import { PageHeader } from "@/components/agro/seller/page-header";
import { RejectReasonModal } from "@/components/agro/admin/reject-reason-modal";
import { Button } from "@/components/base/buttons/button";
import { Package } from "@untitledui/icons";

const fmt = (n: number | string) => new Intl.NumberFormat("uz-UZ").format(Math.round(Number(n)));

export default function AdminPendingProductsPage() {
    const qc = useQueryClient();
    const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string } | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: qk.pendingProducts(),
        queryFn: () => adminApi.getPendingProducts(),
    });

    const { mutate: approve, isPending: approving, variables: approvingId } = useMutation({
        mutationFn: (id: string) => adminApi.approveProduct(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: qk.pendingProducts() }),
    });

    const { mutate: reject, isPending: rejecting } = useMutation({
        mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.rejectProduct(id, reason),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.pendingProducts() });
            setRejectTarget(null);
        },
    });

    const items = data?.items ?? [];

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Tasdiqlash kutilayotgan mahsulotlar"
                subtitle={`${items.length} ta`}
                icon="pending_actions"
            />

            {isLoading ? (
                <div className="flex flex-col gap-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                    <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                        <Package className="size-8 text-[#325f3f]/40" />
                    </div>
                    <p className="text-[15px] font-semibold text-primary">Barcha mahsulotlar ko'rib chiqilgan</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {items.map((product: any) => (
                        <div key={product.id}
                            className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20">
                            {/* Image */}
                            <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-[#f4fafd]">
                                {product.images?.[0] ? (
                                    <img src={product.images[0].url} alt="" className="size-full object-cover" />
                                ) : (
                                    <div className="flex size-full items-center justify-center">
                                        <span className="material-symbols-outlined text-[24px] text-tertiary">eco</span>
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <p className="text-[14px] font-bold text-primary truncate">{product.name_uz}</p>
                                <p className="text-[12px] text-tertiary truncate">
                                    {product.shop?.name} · {product.category?.name_uz ?? "Kategoriyasiz"}
                                </p>
                                <p className="mt-1 text-[13px] font-semibold text-[#325f3f]">
                                    {fmt(product.price)} so'm / {product.unit}
                                </p>
                                {product.is_perishable && (
                                    <span className="mt-1 inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-600 ring-1 ring-orange-200">
                                        🍅 Tez buziladigan
                                    </span>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex shrink-0 flex-col gap-2">
                                <Button
                                    color="primary"
                                    size="sm"
                                    isLoading={approving && approvingId === product.id}
                                    showTextWhileLoading
                                    onClick={() => approve(product.id)}
                                >
                                    Tasdiqlash
                                </Button>
                                <Button
                                    color="primary-destructive"
                                    size="sm"
                                    onClick={() => setRejectTarget({ id: product.id, name: product.name_uz })}
                                >
                                    Rad etish
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {rejectTarget && (
                <RejectReasonModal
                    productName={rejectTarget.name}
                    isLoading={rejecting}
                    onConfirm={(reason) => reject({ id: rejectTarget.id, reason })}
                    onCancel={() => setRejectTarget(null)}
                />
            )}
        </div>
    );
}
