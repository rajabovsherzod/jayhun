"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { getInitials } from "@/utils/get-initials";
import { cx } from "@/utils/cx";

const BUYER_LINKS = [
    { href: "/",         label: "Marketplace",      icon: "storefront" },
    { href: "/products", label: "Mahsulotlar",      icon: "inventory_2" },
    { href: "/farmers",  label: "Fermerlar",        icon: "agriculture" },
    { href: "/prices",   label: "Narxlar",          icon: "trending_up" },
] as const;

const SELLER_ROLES = new Set(["seller", "super_admin", "moderator"]);

export const MobileMenu = ({ onClose }: { onClose: () => void }) => {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const isLoggedIn = status === "authenticated" && !!session;
    const isSeller = isLoggedIn && SELLER_ROLES.has(session.user?.role ?? "");
    const initials = getInitials(session?.user?.full_name ?? session?.user?.phone?.slice(-4));

    return (
        <div className="border-t border-[#c1c9bf]/20 bg-[#f4fafd]/95 backdrop-blur-lg px-4 py-3 flex flex-col gap-1">
            {isSeller ? (
                /* Seller links */
                <>
                    <Link
                        href="/seller"
                        onClick={onClose}
                        className={cx(
                            "flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-colors",
                            pathname.startsWith("/seller")
                                ? "bg-[#325f3f] text-white"
                                : "text-[#414941] hover:bg-[#325f3f]/8 hover:text-[#325f3f]",
                        )}
                    >
                        <span className="material-symbols-outlined text-[20px]">bar_chart</span>
                        Dashboard
                    </Link>
                    <Link
                        href="/seller/products"
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold text-[#414941] hover:bg-[#325f3f]/8 hover:text-[#325f3f] transition-colors"
                    >
                        <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                        Mahsulotlarim
                    </Link>
                    <Link
                        href="/seller/orders"
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold text-[#414941] hover:bg-[#325f3f]/8 hover:text-[#325f3f] transition-colors"
                    >
                        <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                        Buyurtmalar
                    </Link>
                </>
            ) : (
                /* Buyer links */
                BUYER_LINKS.map(({ href, label, icon }) => {
                    const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={onClose}
                            className={cx(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-semibold transition-colors",
                                isActive
                                    ? "bg-[#325f3f] text-white"
                                    : "text-[#414941] hover:bg-[#325f3f]/8 hover:text-[#325f3f]",
                            )}
                        >
                            <span className={cx("material-symbols-outlined text-[20px]", isActive && "icon-fill")}>
                                {icon}
                            </span>
                            {label}
                        </Link>
                    );
                })
            )}

            <div className="mt-2 pt-2 border-t border-[#c1c9bf]/20">
                {isLoggedIn ? (
                    <Link
                        href={isSeller ? "/seller" : "/profile"}
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-[#325f3f]/8 transition-colors"
                    >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#4a7856] text-white text-[13px] font-bold">
                            {initials}
                        </div>
                        <div>
                            <p className="text-[13px] font-semibold text-[#161d1f]">
                                {session.user?.full_name ?? session.user?.phone}
                            </p>
                            <p className="text-[11px] text-[#414941]">
                                {isSeller ? "Boshqaruv paneli" : "Profilni ko'rish"}
                            </p>
                        </div>
                    </Link>
                ) : (
                    <Link
                        href="/auth"
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#325f3f] text-white text-[14px] font-semibold transition-colors hover:bg-[#225031]"
                    >
                        <span className="material-symbols-outlined text-[20px]">login</span>
                        Kirish
                    </Link>
                )}
            </div>
        </div>
    );
};
