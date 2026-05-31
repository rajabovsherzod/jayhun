import Link from "next/link";
import type { SellerDashboard } from "@/lib/seller-api";

interface LowStockAlertProps {
    items: SellerDashboard["lowStockProducts"];
}

const UNIT_LABELS: Record<string, string> = {
    kg: "kg", gramm: "g", tonna: "t", litr: "l", dona: "dona", quti: "quti",
};

export const LowStockAlert = ({ items }: LowStockAlertProps) => {
    if (!items.length) return null;

    return (
        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5">
            <div className="mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined icon-fill text-[20px] text-orange-600">warning</span>
                <h3 className="text-[14px] font-bold text-orange-700">Kam qolgan mahsulotlar</h3>
            </div>
            <div className="flex flex-col gap-2">
                {items.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5">
                        <span className="text-[13px] font-medium text-primary line-clamp-1">{p.name_uz}</span>
                        <span className="shrink-0 text-[12px] font-bold text-orange-600">
                            {p.stock_qty} {UNIT_LABELS[p.unit] ?? p.unit} qoldi
                        </span>
                    </div>
                ))}
            </div>
            <Link
                href="/seller/products"
                className="mt-3 block text-center text-[12px] font-semibold text-orange-600 hover:text-orange-700"
            >
                Mahsulotlarni boshqarish →
            </Link>
        </div>
    );
};
