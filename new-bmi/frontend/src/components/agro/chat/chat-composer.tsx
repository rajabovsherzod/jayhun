"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";
import { Send01 } from "@untitledui/icons";

interface Props {
    onSend: (body: string) => void;
    isLoading?: boolean;
    placeholder?: string;
}

export const ChatComposer = ({ onSend, isLoading, placeholder = "Xabar yozing..." }: Props) => {
    const [text, setText] = useState("");

    const handleSend = () => {
        const body = text.trim();
        if (!body || isLoading) return;
        onSend(body);
        setText("");
    };

    return (
        <div className="flex items-end gap-2 border-t border-[#c1c9bf]/20 bg-white p-3">
            <div className="flex-1">
                <TextArea
                    size="sm"
                    value={text}
                    onChange={setText}
                    placeholder={placeholder}
                    rows={2}
                    textAreaClassName="resize-none"
                />
            </div>
            <Button
                color="primary"
                size="sm"
                isLoading={isLoading}
                isDisabled={!text.trim()}
                onClick={handleSend}
                iconLeading={Send01}
            >
                Jo'natish
            </Button>
        </div>
    );
};
