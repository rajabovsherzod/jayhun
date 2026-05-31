import Image from "next/image";
import Link from "next/link";
import { cx } from "@/utils/cx";

export type ProductCardProps = {
    id: string;
    name: string;
    price: string;
    unit?: string;
    location: string;
    imageUrl: string;
    badge?: string;
    badgeVariant?: "organic" | "new" | "sale" | "greenhouse";
    rating?: number;
    isVerified?: boolean;
    slug?: string;
};

const BADGE_STYLES: Record<string, string> = {
    organic: "bg-[#E8F0E9] text-[#325f3f]",
    new:     "bg-[#cbfed4] text-[#225031]",
    sale:    "bg-[#ffdad2] text-[#814637]",
    greenhouse: "bg-[#e8eff1] text-[#414941]",
};

const BADGE_LABELS: Record<string, string> = {
    organic:    "Organik",
    new:        "Yangi",
    sale:       "Chegirma",
    greenhouse: "Issiqxona",
};

export const ProductCard = ({
    id,
    name,
    price,
    unit = "kg",
    location,
    imageUrl,
    badge,
    badgeVariant = "organic",
    rating,
    isVerified,
    slug,
}: ProductCardProps) => (
    <Link
        href={slug ? `/products/${slug}` : `/products/${id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#c1c9bf]/20 bg-white shadow-ambient transition-all hover:shadow-ambient-lg hover:-translate-y-0.5"
    >
        {/* Image */}
        <div className="relative h-48 overflow-hidden bg-[#e8eff1]">
            <Image
                src={imageUrl}
                alt={name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            {badge && (
                <div className="absolute top-3 left-3">
                    <span className={cx("rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", BADGE_STYLES[badgeVariant])}>
                        {BADGE_LABELS[badgeVariant] ?? badge}
                    </span>
                </div>
            )}
        </div>

        {/* Info */}
        <div className="flex flex-1 flex-col gap-1 p-4">
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-[13px] font-bold text-[#161d1f] leading-tight line-clamp-2">
                    {name}
                </h3>
                {isVerified && (
                    <span className="material-symbols-outlined icon-fill shrink-0 text-[16px] text-[#325f3f]">
                        verified
                    </span>
                )}
            </div>

            <p className="text-[11px] font-medium text-[#636E72]">{location}</p>

            {rating && (
                <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined icon-fill text-[12px] text-[#325f3f]">star</span>
                    <span className="text-[11px] font-semibold text-[#414941]">{rating}</span>
                </div>
            )}

            <div className="mt-auto flex items-center justify-between pt-3">
                <div>
                    <span className="text-[18px] font-bold text-[#161d1f]">{price}</span>
                    <span className="ml-1 text-[12px] text-[#414941]">so'm/{unit}</span>
                </div>
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        // cart add handler
                    }}
                    className="flex size-8 items-center justify-center rounded-full bg-[#e8eff1] text-[#325f3f] transition-colors hover:bg-[#325f3f] hover:text-white"
                    aria-label="Savatga qo'shish"
                >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
            </div>
        </div>
    </Link>
);
