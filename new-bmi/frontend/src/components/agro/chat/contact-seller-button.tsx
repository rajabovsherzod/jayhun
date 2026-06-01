"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useMutation } from "@tanstack/react-query";
import { chatApi } from "@/lib/chat-api";
import { Button } from "@/components/base/buttons/button";
import { MessageChatCircle } from "@untitledui/icons";

interface Props {
    shopId: string;
    productId?: string;
    size?: "sm" | "md";
}

export const ContactSellerButton = ({ shopId, productId, size = "sm" }: Props) => {
    const router = useRouter();
    const { data: session } = useSession();
    const isBuyer = session?.user?.role === "buyer";

    const { mutate, isPending } = useMutation({
        mutationFn: () => chatApi.startConversation(shopId, productId),
        onSuccess: (conv) => router.push(`/chat/${conv.id}`),
    });

    if (!isBuyer) return null;

    return (
        <Button
            color="secondary"
            size={size}
            iconLeading={MessageChatCircle}
            isLoading={isPending}
            showTextWhileLoading
            onClick={() => mutate()}
        >
            Sotuvchi bilan bog'lanish
        </Button>
    );
};
