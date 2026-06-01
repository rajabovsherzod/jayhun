"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";

interface Props {
    productName: string;
    onConfirm: (reason: string) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export const RejectReasonModal = ({ productName, onConfirm, onCancel, isLoading }: Props) => {
    const [reason, setReason] = useState("");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <p className="text-[16px] font-bold text-primary">Rad etish sababi</p>
                <p className="mt-1 text-[13px] text-secondary">
                    <span className="font-semibold text-primary">"{productName}"</span> mahsulotini rad etmoqchisiz.
                </p>
                <div className="mt-4">
                    <TextArea
                        label="Sabab"
                        placeholder="Rad etish sababini kiriting..."
                        value={reason}
                        onChange={setReason}
                        rows={4}
                    />
                </div>
                <div className="mt-4 flex gap-3">
                    <Button color="secondary" size="sm" onClick={onCancel}>Bekor</Button>
                    <Button
                        color="primary-destructive"
                        size="sm"
                        isLoading={isLoading}
                        showTextWhileLoading
                        isDisabled={!reason.trim()}
                        onClick={() => onConfirm(reason.trim())}
                    >
                        Rad etish
                    </Button>
                </div>
            </div>
        </div>
    );
};
