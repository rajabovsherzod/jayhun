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

export default function SellerChatDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

    // Mark read on open
    useEffect(() => {
        chatApi.markRead(id).then(() => {
            qc.invalidateQueries({ queryKey: qk.conversations() });
            qc.invalidateQueries({ queryKey: qk.chatUnread() });
        });
    }, [id, qc]);

    // Scroll to bottom on new messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    const { mutate: sendMsg, isPending: sending } = useMutation({
        mutationFn: (body: string) => chatApi.sendMessage(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.messages(id) });
            qc.invalidateQueries({ queryKey: qk.conversations() });
        },
    });

    const myId = session?.user?.id;
    const title = conv ? (conv.buyer.full_name ?? conv.buyer.phone) : "Xaridor";

    return (
        <div className="flex h-[calc(100vh-160px)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 lg:h-[calc(100vh-96px)]">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-[#c1c9bf]/20 px-4 py-3">
                <Button
                    color="tertiary"
                    size="sm"
                    iconLeading={ArrowLeft}
                    onClick={() => router.push("/seller/chat")}
                />
                <div className="flex size-9 items-center justify-center rounded-xl bg-[#325f3f]/10 text-[13px] font-bold text-[#325f3f]">
                    {title.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                    <p className="text-[13px] font-semibold text-primary">{title}</p>
                    {conv?.product && (
                        <p className="text-[11px] text-[#325f3f]">📦 {conv.product.name_uz}</p>
                    )}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="flex flex-col gap-3">
                    {messages.length === 0 && (
                        <p className="py-8 text-center text-[13px] text-tertiary">Hali xabar yo'q. Birinchi bo'lib yozing.</p>
                    )}
                    {messages.map((msg) => (
                        <MessageBubble
                            key={msg.id}
                            message={msg}
                            isOwn={msg.sender_id === myId}
                        />
                    ))}
                    <div ref={bottomRef} />
                </div>
            </div>

            <ChatComposer onSend={(body) => sendMsg(body)} isLoading={sending} />
        </div>
    );
}
