"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { walletApi } from "@/lib/seller-api";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { PageHeader } from "@/components/agro/seller/page-header";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

const TX_TYPE: Record<string, { label: string; sign: string; color: string }> = {
    credit:       { label: "Sotuv kirim",   sign: "+", color: "text-[#325f3f]" },
    debit:        { label: "Yechish",        sign: "-", color: "text-red-600" },
    refund_debit: { label: "Qaytarish",      sign: "-", color: "text-orange-600" },
    commission:   { label: "Komissiya",      sign: "-", color: "text-orange-600" },
    // legacy fallbacks
    sale:         { label: "Sotuv",          sign: "+", color: "text-[#325f3f]" },
    withdrawal:   { label: "Yechish",        sign: "-", color: "text-red-600" },
    refund:       { label: "Qaytarish",      sign: "-", color: "text-orange-600" },
};

export default function WalletPage() {
    const [withdrawAmount, setWithdrawAmount] = useState("");
    const [card, setCard] = useState("");
    const [success, setSuccess] = useState(false);

    const { data: wallet, isLoading: walletLoading } = useQuery({
        queryKey: ["wallet"],
        queryFn: walletApi.getWallet,
    });

    const { data: transactions, isLoading: txLoading } = useQuery({
        queryKey: ["wallet-transactions"],
        queryFn: () => walletApi.getTransactions(),
    });

    const { mutate: withdraw, isPending: withdrawing } = useMutation({
        mutationFn: () => walletApi.withdraw(Number(withdrawAmount.replace(/\s/g, "")), card),
        onSuccess: () => { setSuccess(true); setWithdrawAmount(""); setCard(""); },
    });

    return (
        <div className="flex flex-col gap-0">
            <PageHeader title="Hamyon" subtitle="Balans va tranzaksiyalar" icon="account_balance_wallet" />
            <div className="flex flex-col gap-6">
            {/* Balance cards */}
            <div className="grid gap-4 sm:grid-cols-3">
                {walletLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                    ))
                ) : (
                    <>
                        <BalanceCard
                            label="Mavjud balans"
                            value={fmt(Number(wallet?.balance ?? 0)) + " so'm"}
                            icon="account_balance_wallet"
                            color="bg-[#cbfed4] text-[#325f3f]"
                        />
                        <BalanceCard
                            label="Kutilayotgan"
                            value={fmt(Number(wallet?.pending_balance ?? 0)) + " so'm"}
                            icon="schedule"
                            color="bg-yellow-100 text-yellow-700"
                        />
                        <BalanceCard
                            label="Jami daromad"
                            value={fmt(Number(wallet?.total_earned ?? 0)) + " so'm"}
                            icon="trending_up"
                            color="bg-blue-50 text-blue-700"
                        />
                    </>
                )}
            </div>

            {/* Withdrawal form */}
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
                <h3 className="mb-4 text-[15px] font-bold text-primary">Pul yechish</h3>

                {success && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#e8f5e9] px-4 py-3 text-[13px] font-semibold text-[#325f3f]">
                        <span className="material-symbols-outlined icon-fill text-[16px]">check_circle</span>
                        Ariza yuborildi! 1–2 ish kunida karta ga tushadi.
                    </div>
                )}

                <div className="flex flex-col gap-4">
                    <Input
                        label="Karta raqami"
                        placeholder="8600 0000 0000 0000"
                        value={card}
                        onChange={setCard}
                        size="md"
                    />
                    <Input
                        label="Miqdor (so'm)"
                        placeholder="Masalan: 500000"
                        value={withdrawAmount}
                        onChange={setWithdrawAmount}
                        size="md"
                    />
                    <Button
                        color="primary"
                        size="md"
                        isLoading={withdrawing}
                        showTextWhileLoading
                        isDisabled={!card || !withdrawAmount || withdrawing}
                        onClick={() => withdraw()}
                        className="w-full sm:w-auto"
                    >
                        Yechish so'rovi yuborish
                    </Button>
                </div>
            </div>

            {/* Transactions */}
            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                <div className="border-b border-[#f0eded] px-5 py-4">
                    <h3 className="text-[15px] font-bold text-primary">Tranzaksiyalar</h3>
                </div>

                {txLoading ? (
                    <div className="flex flex-col gap-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-center justify-between border-b border-[#f0eded] px-5 py-4">
                                <div className="h-4 w-32 animate-pulse rounded bg-[#e8eae8]" />
                                <div className="h-4 w-20 animate-pulse rounded bg-[#e8eae8]" />
                            </div>
                        ))}
                    </div>
                ) : !transactions?.items?.length ? (
                    <div className="flex flex-col items-center gap-2 py-12 text-center text-tertiary">
                        <span className="material-symbols-outlined text-[40px] text-[#c1c9bf]">receipt_long</span>
                        <p className="text-[13px]">Tranzaksiyalar yo'q</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        {transactions.items.map((tx: any) => {
                            const cfg = TX_TYPE[tx.type] ?? { label: tx.type, sign: "+", color: "text-primary" };
                            return (
                                <div key={tx.id} className="flex items-center justify-between border-b border-[#f0eded] px-5 py-4 last:border-0">
                                    <div>
                                        <p className="text-[13px] font-semibold text-primary">{cfg.label}</p>
                                        <p className="text-[11px] text-tertiary">
                                            {new Date(tx.created_at).toLocaleDateString("uz-UZ")}
                                            {tx.description && ` · ${tx.description}`}
                                        </p>
                                    </div>
                                    <span className={`text-[14px] font-bold ${cfg.color}`}>
                                        {cfg.sign}{fmt(Number(tx.amount))} so'm
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            </div>
        </div>
    );
}

const BalanceCard = ({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) => (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
        <div className={`inline-flex size-10 items-center justify-center rounded-xl ${color}`}>
            <span className="material-symbols-outlined icon-fill text-[20px]">{icon}</span>
        </div>
        <p className="mt-3 truncate text-[20px] font-bold text-primary">{value}</p>
        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-tertiary">{label}</p>
    </div>
);
