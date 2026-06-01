import { cx } from "@/utils/cx";

const STATUS_CFG: Record<string, { label: string; dot: string; badge: string }> = {
    new:       { label: "Yangi",           dot: "bg-blue-500",   badge: "bg-blue-50 text-blue-700 ring-blue-200" },
    pre_order: { label: "🌱 Oldindan",     dot: "bg-emerald-400",badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    confirmed: { label: "Tasdiqlangan",    dot: "bg-[#325f3f]",  badge: "bg-[#e8f5e9] text-[#225031] ring-[#c8e6c9]" },
    preparing: { label: "Tayyorlanmoqda",  dot: "bg-amber-500",  badge: "bg-amber-50 text-amber-700 ring-amber-200" },
    shipped:   { label: "Jo'natildi",      dot: "bg-purple-500", badge: "bg-purple-50 text-purple-700 ring-purple-200" },
    delivered: { label: "Yetkazildi",      dot: "bg-teal-500",   badge: "bg-teal-50 text-teal-700 ring-teal-200" },
    completed: { label: "Yakunlangan",     dot: "bg-[#325f3f]",  badge: "bg-[#e8f5e9] text-[#225031] ring-[#c8e6c9]" },
    cancelled: { label: "Bekor qilingan",  dot: "bg-red-400",    badge: "bg-red-50 text-red-600 ring-red-200" },
};

export const OrderStatusBadge = ({ status }: { status: string }) => {
    const cfg = STATUS_CFG[status] ?? { label: status, dot: "bg-gray-400", badge: "bg-gray-100 text-gray-600 ring-gray-200" };
    return (
        <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1", cfg.badge)}>
            <span className={cx("size-1.5 rounded-full", cfg.dot)} />
            {cfg.label}
        </span>
    );
};

export { STATUS_CFG };
