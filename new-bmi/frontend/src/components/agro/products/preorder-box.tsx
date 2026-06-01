"use client";

import { useState } from "react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { Calendar } from "@untitledui/icons";

interface Props {
    maxPreorderDays: number;
    price: number;
    unit: string;
    quantity: number;
    onOrder: (harvestDate: string) => void;
    isLoading?: boolean;
}

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

export const PreorderBox = ({ maxPreorderDays, price, unit, quantity, onOrder, isLoading }: Props) => {
    const [harvestDate, setHarvestDate] = useState("");

    const today = new Date();
    const minDate = new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    const maxDate = new Date(today.getTime() + maxPreorderDays * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const total = price * quantity;
    const deposit = Math.round(total * 0.3);
    const remaining = total - deposit;

    return (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-3 flex items-center gap-2">
                <span className="text-[18px]">🌱</span>
                <p className="text-[14px] font-bold text-emerald-800">Oldindan buyurtma</p>
            </div>
            <p className="mb-3 text-[12px] leading-relaxed text-emerald-700">
                Hosil hali yig'ilmagan. Sana tanlang — hosil tayyor bo'lganda yetkaziladi.
            </p>

            <div className="mb-3">
                <Input
                    label="Kutilayotgan hosil sanasi"
                    type="date"
                    value={harvestDate}
                    onChange={setHarvestDate}
                    size="sm"
                />
                <p className="mt-1 text-[11px] text-emerald-600">
                    Eng oldingi: {minDate} · Eng kechki: {maxDate}
                </p>
            </div>

            <div className="mb-4 rounded-xl bg-white p-3 ring-1 ring-emerald-200">
                <div className="flex items-center justify-between text-[12px]">
                    <span className="text-secondary">Umumiy summa ({quantity} {unit})</span>
                    <span className="font-bold text-primary">{fmt(total)} so'm</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[12px]">
                    <span className="text-emerald-700">Hozir to'lov (30% deposit)</span>
                    <span className="font-bold text-emerald-700">{fmt(deposit)} so'm</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[12px] text-tertiary">
                    <span>Hosil bo'lganda qolgan summa</span>
                    <span>{fmt(remaining)} so'm</span>
                </div>
            </div>

            <Button
                color="primary"
                size="md"
                iconLeading={Calendar}
                isLoading={isLoading}
                showTextWhileLoading
                isDisabled={!harvestDate}
                onClick={() => harvestDate && onOrder(harvestDate)}
                className="w-full"
            >
                Oldindan buyurtma · {fmt(deposit)} so'm
            </Button>
        </div>
    );
};
