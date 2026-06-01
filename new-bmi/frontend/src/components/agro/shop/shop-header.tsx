import { Star01 } from "@untitledui/icons";

interface Shop {
    name: string;
    description?: string;
    logo_url?: string;
    banner_url?: string;
    region?: string;
    district?: string;
    rating?: number;
    total_sales?: number;
    is_verified?: boolean;
}

export const ShopHeader = ({ shop }: { shop: Shop }) => (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
        {/* Banner */}
        <div className="relative h-32 w-full bg-gradient-to-br from-[#325f3f] to-[#4a7856] sm:h-44">
            {shop.banner_url && (
                <img src={shop.banner_url} alt="" className="h-full w-full object-cover" />
            )}
        </div>

        <div className="px-5 pb-5">
            {/* Logo + info */}
            <div className="flex items-end gap-4 -mt-8 mb-3">
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md ring-2 ring-white">
                    {shop.logo_url ? (
                        <img src={shop.logo_url} alt={shop.name} className="size-full object-cover" />
                    ) : (
                        <span className="material-symbols-outlined icon-fill text-[32px] text-[#325f3f]">storefront</span>
                    )}
                </div>
                <div className="mb-1">
                    <div className="flex items-center gap-1.5">
                        <p className="text-[18px] font-bold text-primary">{shop.name}</p>
                        {shop.is_verified && (
                            <span className="text-[#325f3f]">✓</span>
                        )}
                    </div>
                    {(shop.region || shop.district) && (
                        <p className="flex items-center gap-1 text-[12px] text-tertiary">
                            <span className="material-symbols-outlined text-[13px]">location_on</span>
                            {[shop.district, shop.region].filter(Boolean).join(", ")}
                        </p>
                    )}
                </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-4">
                {(shop.rating ?? 0) > 0 && (
                    <div className="flex items-center gap-1">
                        <Star01 className="size-3.5 text-amber-400" />
                        <span className="text-[13px] font-semibold text-primary">{Number(shop.rating).toFixed(1)}</span>
                    </div>
                )}
                {(shop.total_sales ?? 0) > 0 && (
                    <p className="text-[12px] text-tertiary">{shop.total_sales?.toLocaleString()} ta sotuv</p>
                )}
            </div>

            {shop.description && (
                <p className="mt-3 text-[13px] leading-relaxed text-secondary">{shop.description}</p>
            )}
        </div>
    </div>
);
