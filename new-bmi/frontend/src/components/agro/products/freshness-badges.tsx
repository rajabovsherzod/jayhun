interface Product {
    is_organic?: boolean;
    is_perishable?: boolean;
    requires_cold_chain?: boolean;
    harvest_date?: string | null;
    expiry_date?: string | null;
    shelf_life_days?: number | null;
}

function daysAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    return Math.floor(diff / (24 * 60 * 60 * 1000));
}

function daysLeft(dateStr: string) {
    const diff = new Date(dateStr).getTime() - Date.now();
    return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

export const FreshnessBadges = ({ product }: { product: Product }) => {
    const badges: { key: string; label: string; style: string }[] = [];

    if (product.is_organic) {
        badges.push({ key: "organic", label: "🌿 Organik", style: "bg-[#e8f5e9] text-[#325f3f] ring-[#c8e6c9]" });
    }

    if (product.harvest_date) {
        const ago = daysAgo(product.harvest_date);
        const label = ago <= 0 ? "Bugun yig'ilgan" : ago === 1 ? "Kecha yig'ilgan" : `${ago} kun oldin yig'ilgan`;
        const style = ago <= 2
            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
            : "bg-amber-50 text-amber-700 ring-amber-200";
        badges.push({ key: "harvest", label: `🌾 ${label}`, style });
    }

    if (product.expiry_date) {
        const left = daysLeft(product.expiry_date);
        const label = left <= 0 ? "Muddati o'tgan" : left <= 3 ? `⚠ ${left} kun qoldi` : `Muddati: ${new Date(product.expiry_date).toLocaleDateString("uz-UZ")}`;
        const style = left <= 3
            ? "bg-red-50 text-red-600 ring-red-200"
            : "bg-blue-50 text-blue-700 ring-blue-200";
        badges.push({ key: "expiry", label, style });
    }

    if (product.requires_cold_chain) {
        badges.push({ key: "cold", label: "❄️ Sovuq zanjir", style: "bg-blue-50 text-blue-700 ring-blue-200" });
    }

    if (!badges.length) return null;

    return (
        <div className="flex flex-wrap gap-1.5">
            {badges.map((b) => (
                <span key={b.key} className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${b.style}`}>
                    {b.label}
                </span>
            ))}
        </div>
    );
};
