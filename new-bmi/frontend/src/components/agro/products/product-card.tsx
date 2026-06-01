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
        <div className="relative aspect-[4/3] overflow-hidden bg-[#e8eff1]">
            {imageUrl ? (
                <Image
                    src={imageUrl}
                    alt={name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
            ) : (
                <div className="flex h-full items-center justify-center">
                    <span className="material-symbols-outlined text-[48px] text-[#c1c9bf]">eco</span>
                </div>
            )}
            {badge && (
                <div className="absolute top-2.5 left-2.5">
                    <span className={cx("rounded-lg px-2 py-0.5 text-[10px] font-bold", BADGE_STYLES[badgeVariant])}>
                        {BADGE_LABELS[badgeVariant] ?? badge}
                    </span>
                </div>
            )}
        </div>

        {/* Info */}
        <div className="flex flex-1 flex-col gap-1.5 p-3">
            <div className="flex items-start gap-1">
                <h3 className="flex-1 text-[13px] font-bold leading-snug text-primary line-clamp-2">
                    {name}
                </h3>
                {isVerified && (
                    <span className="material-symbols-outlined icon-fill shrink-0 text-[15px] text-[#325f3f]">
                        verified
                    </span>
                )}
            </div>

            <p className="text-[11px] text-tertiary line-clamp-1">{location}</p>

            {rating ? (
                <div className="flex items-center gap-0.5">
                    <span className="material-symbols-outlined icon-fill text-[12px] text-amber-400">star</span>
                    <span className="text-[11px] font-semibold text-secondary">{Number(rating).toFixed(1)}</span>
                </div>
            ) : null}

            <div className="mt-auto pt-2">
                <div className="mb-2">
                    <p className="text-[17px] font-bold leading-tight text-[#325f3f]">{price} <span className="text-[11px] font-normal text-tertiary">so'm/{unit}</span></p>
                </div>
                <div className="flex h-8 items-center justify-center rounded-lg bg-[#325f3f] text-[12px] font-semibold text-white transition-colors group-hover:bg-[#2a5235]">
                    Ko'rish
                </div>
            </div>
        </div>
    </Link>
);
