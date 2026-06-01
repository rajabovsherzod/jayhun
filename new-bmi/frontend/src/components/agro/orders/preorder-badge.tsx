const fmt = (n: number | string) => new Intl.NumberFormat("uz-UZ").format(Math.round(Number(n)));

interface Props {
    harvestDate?: string | null;
    depositAmount?: number | string | null;
    depositPaid?: boolean;
    remainingAmount?: number | string | null;
    compact?: boolean;
}

export const PreorderBadge = ({ harvestDate, depositAmount, depositPaid, remainingAmount, compact }: Props) => (
    <div className={`rounded-xl border border-emerald-200 bg-emerald-50 ${compact ? "px-2.5 py-1.5" : "p-3"}`}>
        <p className={`font-bold text-emerald-700 ${compact ? "text-[11px]" : "text-[12px]"}`}>
            🌱 Oldindan buyurtma
        </p>
        {!compact && (
            <div className="mt-1.5 flex flex-col gap-1">
                {harvestDate && (
                    <p className="text-[11px] text-emerald-600">
                        Kutilayotgan hosil: <strong>{new Date(harvestDate).toLocaleDateString("uz-UZ")}</strong>
                    </p>
                )}
                {depositAmount && (
                    <p className="text-[11px] text-emerald-600">
                        Deposit: <strong className={depositPaid ? "text-emerald-700" : "text-orange-600"}>
                            {depositPaid ? "✅ To'langan" : "⏳ Kutilmoqda"} ({fmt(depositAmount)} so'm)
                        </strong>
                    </p>
                )}
                {remainingAmount && depositPaid && (
                    <p className="text-[11px] text-secondary">
                        Qolgan summa: <strong>{fmt(remainingAmount)} so'm</strong>
                    </p>
                )}
            </div>
        )}
    </div>
);
