"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { chatApi } from "@/lib/chat-api";
import { qk } from "@/lib/query-keys";
import { ConversationItem } from "@/components/agro/chat/conversation-item";
import { MessageChatCircle } from "@untitledui/icons";
import Link from "next/link";

export default function BuyerChatPage() {
    const router = useRouter();
    const { status } = useSession();

    const { data: conversations = [], isLoading } = useQuery({
        queryKey: qk.conversations(),
        queryFn: chatApi.listConversations,
        refetchInterval: 5000,
        enabled: status === "authenticated",
    });

    return (
        <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 md:pb-10 md:pt-8">
            <h1 className="mb-5 text-[20px] font-bold text-primary">Xabarlar</h1>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                {isLoading ? (
                    <div className="flex flex-col gap-2 p-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#f0f7f2]" />
                        ))}
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 py-20 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <MessageChatCircle className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Xabarlar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">
                                Mahsulot sahifasidan sotuvchi bilan bog'laning
                            </p>
                        </div>
                        <Link href="/products"
                            className="rounded-xl bg-[#325f3f] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#2a5235]">
                            Mahsulotlarga o'tish
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col divide-y divide-[#f4f4f4] p-2">
                        {conversations.map((conv) => (
                            <ConversationItem
                                key={conv.id}
                                conv={conv}
                                role="buyer"
                                onClick={() => router.push(`/chat/${conv.id}`)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
