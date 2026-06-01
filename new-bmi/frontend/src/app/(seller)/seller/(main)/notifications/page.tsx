"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/lib/seller-api";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { Bell01, CheckCircle } from "@untitledui/icons";

const NOTIF_ICONS: Record<string, string> = {
    order_new:       "shopping_bag",
    order_confirmed: "check_circle",
    order_cancelled: "cancel",
    order_delivered: "local_shipping",
    complaint_new:   "report",
    complaint_resolved: "gavel",
    review_new:      "star",
    product_approved: "inventory_2",
    product_rejected: "block",
    low_stock:       "warning",
    payment:         "payments",
};

const NOTIF_COLORS: Record<string, string> = {
    order_new:       "bg-blue-100 text-blue-600",
    order_confirmed: "bg-[#e8f5e9] text-[#325f3f]",
    order_cancelled: "bg-red-100 text-red-600",
    complaint_new:   "bg-orange-100 text-orange-600",
    review_new:      "bg-amber-100 text-amber-600",
    product_rejected: "bg-red-100 text-red-600",
    low_stock:       "bg-orange-100 text-orange-600",
};

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return "Hozir";
    if (min < 60) return `${min} daqiqa oldin`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h} soat oldin`;
    const d = Math.floor(h / 24);
    return `${d} kun oldin`;
}

export default function NotificationsPage() {
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ["notifications"],
        queryFn: () => notificationsApi.getList({ limit: 50 }),
        refetchInterval: 30_000,
    });

    const { mutate: markRead } = useMutation({
        mutationFn: (id: string) => notificationsApi.markRead(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
    });

    const { mutate: markAll, isPending: markingAll } = useMutation({
        mutationFn: () => notificationsApi.markAllRead(),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
    });

    const notifications = data?.items ?? [];
    const unread = data?.unread ?? 0;

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Bildirishnomalar"
                subtitle={unread > 0 ? `${unread} ta o'qilmagan` : "Hammasi o'qilgan"}
                icon="notifications"
                action={
                    unread > 0 ? (
                        <Button
                            color="secondary"
                            size="sm"
                            iconLeading={CheckCircle}
                            isLoading={markingAll}
                            onClick={() => markAll()}
                        >
                            Barchasini o'qildi deb belgilash
                        </Button>
                    ) : undefined
                }
            />

            <div className="flex flex-col gap-4">
                {isLoading ? (
                    <div className="flex flex-col gap-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <Bell01 className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Bildirishnomalar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">Yangi bildirishnomalar bu yerda ko'rinadi</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                        {notifications.map((notif: any, i: number) => {
                            const icon = NOTIF_ICONS[notif.type] ?? "notifications";
                            const colorClass = NOTIF_COLORS[notif.type] ?? "bg-[#f0f7f2] text-[#325f3f]";
                            return (
                                <button
                                    key={notif.id}
                                    onClick={() => !notif.is_read && markRead(notif.id)}
                                    className={`flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-[#f9fafb] ${
                                        i < notifications.length - 1 ? "border-b border-[#f0eded]" : ""
                                    } ${!notif.is_read ? "bg-[#f4fafd]" : ""}`}
                                >
                                    <div className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${colorClass}`}>
                                        <span className="material-symbols-outlined icon-fill text-[18px]">{icon}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-[13px] leading-snug ${!notif.is_read ? "font-bold text-primary" : "font-medium text-secondary"}`}>
                                                {notif.title}
                                            </p>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                {!notif.is_read && (
                                                    <span className="size-2 rounded-full bg-[#325f3f]" />
                                                )}
                                                <span className="text-[11px] text-tertiary whitespace-nowrap">
                                                    {timeAgo(notif.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                        {notif.body && (
                                            <p className="mt-0.5 text-[12px] text-tertiary line-clamp-2">{notif.body}</p>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
