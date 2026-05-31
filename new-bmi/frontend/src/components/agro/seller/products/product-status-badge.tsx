import type { ProductStatus } from "@/lib/seller-api";

const STATUS_CONFIG: Record<ProductStatus, { label: string; className: string }> = {
    active:      { label: "Faol",         className: "bg-[#cbfed4] text-[#225031]" },
    pending:     { label: "Kutilmoqda",   className: "bg-yellow-100 text-yellow-800" },
    draft:       { label: "Qoralama",     className: "bg-[#e5e2e1] text-secondary" },
    rejected:    { label: "Rad etildi",   className: "bg-red-100 text-red-700" },
    hidden:      { label: "Yashirin",     className: "bg-[#e5e2e1] text-secondary" },
    expired:     { label: "Muddati o'tdi", className: "bg-orange-100 text-orange-700" },
    out_of_stock: { label: "Tugadi",      className: "bg-gray-100 text-gray-600" },
};

export const ProductStatusBadge = ({ status }: { status: ProductStatus }) => {
    const { label, className } = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
    return (
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${className}`}>
            {label}
        </span>
    );
};
