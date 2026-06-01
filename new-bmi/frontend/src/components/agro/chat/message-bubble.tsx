"use client";

import type { Message } from "@/lib/chat-api";
import { cx } from "@/utils/cx";

interface Props {
    message: Message;
    isOwn: boolean;
}

function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
}

export const MessageBubble = ({ message, isOwn }: Props) => (
    <div className={cx("flex gap-2", isOwn ? "flex-row-reverse" : "flex-row")}>
        {!isOwn && (
            <div className="flex size-7 shrink-0 items-center justify-center self-end rounded-full bg-[#325f3f]/10 text-[10px] font-bold text-[#325f3f]">
                {(message.sender.full_name ?? "?").charAt(0).toUpperCase()}
            </div>
        )}

        <div className={cx("flex max-w-[75%] flex-col gap-1", isOwn ? "items-end" : "items-start")}>
            <div
                className={cx(
                    "rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed",
                    isOwn
                        ? "rounded-tr-sm bg-[#325f3f] text-white"
                        : "rounded-tl-sm bg-white text-primary ring-1 ring-[#c1c9bf]/20",
                )}
            >
                {message.body}
            </div>

            {message.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                    {message.attachments.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer"
                            className="rounded-lg overflow-hidden border border-[#c1c9bf]/20">
                            <img src={url} alt="" className="h-20 w-20 object-cover" />
                        </a>
                    ))}
                </div>
            )}

            <span className="text-[10px] text-tertiary">{formatTime(message.created_at)}</span>
        </div>
    </div>
);
