"use client";

import { useQuery } from "@tanstack/react-query";
import { chatApi } from "@/lib/chat-api";
import { qk } from "@/lib/query-keys";

export const UnreadBadge = () => {
    const { data } = useQuery({
        queryKey: qk.chatUnread(),
        queryFn: chatApi.unreadCount,
        refetchInterval: 10000,
    });

    const count = data?.unread_count ?? 0;
    if (count === 0) return null;

    return (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
            {count > 9 ? "9+" : count}
        </span>
    );
};
