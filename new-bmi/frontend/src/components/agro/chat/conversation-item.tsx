"use client";

import type { Conversation } from "@/lib/chat-api";
import { cx } from "@/utils/cx";

interface Props {
    conv: Conversation;
    active?: boolean;
    role: "buyer" | "seller";
    onClick: () => void;
}

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "hozirgina";
    if (m < 60) return `${m} daq`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} soat`;
    return `${Math.floor(h / 24)} kun`;
}

export const ConversationItem = ({ conv, active, role, onClick }: Props) => {
    const title = role === "buyer" ? conv.shop.name : (conv.buyer.full_name ?? conv.buyer.phone);
    const subtitle = conv.product ? `📦 ${conv.product.name_uz}` : null;
    const unread = conv.unread_count;

    return (
        // Navigatsiya tab — role="button" bilan accessibility saqlanadi
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e) => e.key === "Enter" && onClick()}
            className={cx(
                "flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-3 text-left transition-all",
                active ? "bg-[#325f3f]/10" : "hover:bg-[#f4fafd]",
            )}
        >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#325f3f]/10 text-[13px] font-bold text-[#325f3f]">
                {title.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold text-primary">{title}</p>
                    <span className="shrink-0 text-[10px] text-tertiary">{timeAgo(conv.last_message_at)}</span>
                </div>
                {subtitle && <p className="truncate text-[11px] text-[#325f3f]">{subtitle}</p>}
                <p className="mt-0.5 truncate text-[12px] text-secondary">
                    {conv.last_message ?? "Suhbat boshlandi"}
                </p>
            </div>

            {unread > 0 && (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#325f3f] text-[10px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                </span>
            )}
        </div>
    );
};
