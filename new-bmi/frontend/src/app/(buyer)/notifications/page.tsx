"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { buyerNotificationsApi } from "@/lib/buyer-api";
import { qk } from "@/lib/query-keys";
import { NotificationItem } from "@/components/agro/notifications/notification-item";
import { Button } from "@/components/base/buttons/button";
import { Bell01 } from "@untitledui/icons";

export default function NotificationsPage() {
    const qc = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: qk.buyerNotifications(),
        queryFn: () => buyerNotificationsApi.getList({ limit: 50 }),
    });

    const { mutate: markRead } = useMutation({
        mutationFn: (id: string) => buyerNotificationsApi.markRead(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: qk.buyerNotifications() }),
    });

    const { mutate: markAll, isPending: markingAll } = useMutation({
        mutationFn: buyerNotificationsApi.markAllRead,
        onSuccess: () => qc.invalidateQueries({ queryKey: qk.buyerNotifications() }),
    });

    const items = data?.items ?? [];
    const unread = data?.unread ?? 0;

    return (
        <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 md:pb-10 md:pt-8">
            <div className="mb-5 flex items-center justify-between">
                <div>
                    <h1 className="text-[20px] font-bold text-primary">Bildirishnomalar</h1>
                    {unread > 0 && <p className="text-[12px] text-tertiary">{unread} ta o'qilmagan</p>}
                </div>
                {unread > 0 && (
                    <Button
                        color="link-color"
                        size="sm"
                        isLoading={markingAll}
                        onClick={() => markAll()}
                    >
                        Hammasini o'qildi
                    </Button>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                {isLoading ? (
                    <div className="flex flex-col gap-2 p-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#f0f7f2]" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 py-20 text-center">
                        <Bell01 className="size-10 text-[#c1c9bf]" />
                        <p className="text-[14px] font-semibold text-primary">Bildirishnomalar yo'q</p>
                    </div>
                ) : (
                    <div className="divide-y divide-[#f4f4f4]">
                        {items.map((n: any) => (
                            <NotificationItem
                                key={n.id}
                                notification={n}
                                onRead={markRead}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
