"use client";

import { use, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { chatApi } from "@/lib/chat-api";
import { qk } from "@/lib/query-keys";
import { MessageBubble } from "@/components/agro/chat/message-bubble";
import { ChatComposer } from "@/components/agro/chat/chat-composer";
import { Button } from "@/components/base/buttons/button";
import { ArrowLeft } from "@untitledui/icons";
import Link from "next/link";

export default function BuyerChatDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const qc = useQueryClient();
    const { data: session } = useSession();
    const bottomRef = useRef<HTMLDivElement>(null);

    const { data: conversations = [] } = useQuery({
        queryKey: qk.conversations(),
        queryFn: chatApi.listConversations,
        staleTime: 10000,
    });
    const conv = conversations.find((c) => c.id === id);

    const { data: messages = [] } = useQuery({
        queryKey: qk.messages(id),
        queryFn: () => chatApi.getMessages(id),
        refetchInterval: 3000,
    });

    useEffect(() => {
        chatApi.markRead(id).then(() => {
            qc.invalidateQueries({ queryKey: qk.conversations() });
            qc.invalidateQueries({ queryKey: qk.chatUnread() });
        });
    }, [id, qc]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    const { mutate: send, isPending: sending } = useMutation({
        mutationFn: (body: string) => chatApi.sendMessage(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.messages(id) });
            qc.invalidateQueries({ queryKey: qk.conversations() });
        },
    });

    const myId = session?.user?.id;
    const shopName = conv?.shop.name ?? "Sotuvchi";

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-col px-4 pb-28 pt-6 md:pb-10 md:pt-8">
            {/* Header */}
            <div className="mb-4 flex items-center gap-3">
                <Button color="tertiary" size="sm" iconLeading={ArrowLeft} onClick={() => router.push("/chat")} />
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#325f3f]/10 text-[13px] font-bold text-[#325f3f]">
                    {shopName.charAt(0).toUpperCase()}
                </div>
                <div>
                    <p className="text-[14px] font-bold text-primary">{shopName}</p>
                    {conv?.shop.slug && (
                        <Link href={`/shops/${conv.shop.slug}`} className="text-[11px] text-[#325f3f] hover:underline">
                            Do'konga o'tish →
                        </Link>
                    )}
                </div>
            </div>

            {conv?.product && (
                <div className="mb-3 flex items-center gap-2 rounded-xl bg-[#f0f7f2] px-3 py-2">
                    <span className="material-symbols-outlined text-[14px] text-[#325f3f]">inventory_2</span>
                    <p className="text-[12px] font-semibold text-[#325f3f]">{conv.product.name_uz}</p>
                </div>
            )}

            {/* Messages */}
            <div className="flex h-[calc(100vh-280px)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="flex flex-col gap-3">
                        {messages.length === 0 && (
                            <p className="py-8 text-center text-[13px] text-tertiary">
                                Suhbat boshlandi. Savolingizni yozing.
                            </p>
                        )}
                        {messages.map((msg) => (
                            <MessageBubble key={msg.id} message={msg} isOwn={msg.sender_id === myId} />
                        ))}
                        <div ref={bottomRef} />
                    </div>
                </div>
                <ChatComposer onSend={(body) => send(body)} isLoading={sending} />
            </div>
        </main>
    );
}
