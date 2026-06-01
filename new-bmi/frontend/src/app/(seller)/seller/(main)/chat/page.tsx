"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { chatApi } from "@/lib/chat-api";
import { qk } from "@/lib/query-keys";
import { ConversationItem } from "@/components/agro/chat/conversation-item";
import { PageHeader } from "@/components/agro/seller/page-header";
import { MessageChatCircle } from "@untitledui/icons";

export default function SellerChatPage() {
    const router = useRouter();

    const { data: conversations = [], isLoading } = useQuery({
        queryKey: qk.conversations(),
        queryFn: chatApi.listConversations,
        refetchInterval: 5000,
    });

    return (
        <div className="flex flex-col gap-0">
            <PageHeader title="Xabarlar" subtitle={`${conversations.length} ta suhbat`} icon="chat" />

            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                {isLoading ? (
                    <div className="flex flex-col gap-2 p-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-14 animate-pulse rounded-xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 py-20 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <MessageChatCircle className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Xabarlar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">Xaridorlar mahsulotlaringiz haqida savol berganda bu yerda ko'rinadi</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col divide-y divide-[#f0eded] p-2">
                        {conversations.map((conv) => (
                            <ConversationItem
                                key={conv.id}
                                conv={conv}
                                role="seller"
                                onClick={() => router.push(`/seller/chat/${conv.id}`)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
