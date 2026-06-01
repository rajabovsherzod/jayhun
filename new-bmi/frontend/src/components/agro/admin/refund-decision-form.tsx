"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";
import { InputNumber } from "@/components/base/input/input-number";
interface Props {
    orderTotal: number;
    onSubmit: (dto: { decision: string; refund_type: "full" | "partial" | "none"; refund_amount?: number }) => void;
    isLoading?: boolean;
}

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

const TYPES: { value: "none" | "partial" | "full"; label: string; style: string; activeStyle: string }[] = [
    { value: "none",    label: "Qaytarilmaydi",   style: "text-tertiary ring-[#c1c9bf]/30",   activeStyle: "bg-gray-700 text-white ring-gray-700" },
    { value: "partial", label: "Qisman qaytarish", style: "text-tertiary ring-[#c1c9bf]/30",   activeStyle: "bg-amber-500 text-white ring-amber-500" },
    { value: "full",    label: "To'liq qaytarish", style: "text-tertiary ring-[#c1c9bf]/30",   activeStyle: "bg-[#325f3f] text-white ring-[#325f3f]" },
];

export const RefundDecisionForm = ({ orderTotal, onSubmit, isLoading }: Props) => {
    const [refundType, setRefundType] = useState<"full" | "partial" | "none">("none");
    const [refundAmount, setRefundAmount] = useState<number>(0);
    const [decision, setDecision] = useState("");

    const handleSubmit = () => {
        if (!decision.trim()) return;
        onSubmit({
            decision,
            refund_type: refundType,
            refund_amount: refundType === "partial" ? refundAmount : refundType === "full" ? orderTotal : undefined,
        });
    };

    return (
        <div className="mt-4 rounded-xl border border-[#c1c9bf]/30 p-4">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-tertiary">Qaror</p>

            <div className="mb-3 flex gap-2">
                {TYPES.map((t) => (
                    <Button
                        key={t.value}
                        color={refundType === t.value ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => setRefundType(t.value)}
                    >
                        {t.label}
                    </Button>
                ))}
            </div>

            {refundType === "full" && (
                <p className="mb-3 rounded-lg bg-[#e8f5e9] px-3 py-2 text-[12px] font-semibold text-[#325f3f]">
                    To'liq summa: {fmt(orderTotal)} so'm qaytariladi
                </p>
            )}

            {refundType === "partial" && (
                <div className="mb-3">
                    <InputNumber
                        label="Qaytarish summasi (so'm)"
                        placeholder="0"
                        value={refundAmount}
                        onChange={(v) => setRefundAmount(v ?? 0)}
                        maxValue={orderTotal}
                        minValue={0}
                        size="sm"
                    />
                </div>
            )}

            <div className="mb-3">
                <TextArea
                    label="Qaror asosi"
                    placeholder="Buyurtmachi ko'radi..."
                    value={decision}
                    onChange={setDecision}
                    rows={3}
                />
            </div>

            <Button
                color="primary"
                size="sm"
                isLoading={isLoading}
                showTextWhileLoading
                isDisabled={!decision.trim() || (refundType === "partial" && !refundAmount)}
                onClick={handleSubmit}
            >
                Qarorni saqlash
            </Button>
        </div>
    );
};
