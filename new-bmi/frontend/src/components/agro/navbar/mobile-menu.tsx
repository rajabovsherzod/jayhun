"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { getInitials } from "@/utils/get-initials";
import { cx } from "@/utils/cx";

const BUYER_LINKS = [
    { href: "/",         label: "Bosh sahifa",  icon: "home" },
    { href: "/products", label: "Mahsulotlar",  icon: "inventory_2" },
    { href: "/orders",   label: "Buyurtmalarim", icon: "receipt_long" },
    { href: "/cart",     label: "Savat",        icon: "shopping_basket" },
] as const;

const GUEST_LINKS = [
    { href: "/",         label: "Marketplace",  icon: "storefront" },
    { href: "/products", label: "Mahsulotlar",  icon: "inventory_2" },
] as const;

const SELLER_ROLES = new Set(["seller", "super_admin", "moderator"]);

export const MobileMenu = ({ onClose }: { onClose: () => void }) => {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const isLoggedIn = status === "authenticated" && !!session;
    const isSeller = isLoggedIn && SELLER_ROLES.has(session.user?.role ?? "");
    const isBuyer = isLoggedIn && session.user?.role === "buyer";
    const initials = getInitials(session?.user?.full_name ?? session?.user?.phone?.slice(-4));

    const links = isBuyer ? BUYER_LINKS : GUEST_LINKS;

    return (
        <div className="flex flex-col gap-1 border-t border-[#c1c9bf]/20 bg-[#f4fafd]/95 px-4 py-3 backdrop-blur-lg">
            {isSeller ? (
                <>
                    <MobileLink href="/seller"          icon="bar_chart"    label="Dashboard"    pathname={pathname} onClick={onClose} />
                    <MobileLink href="/seller/products"  icon="inventory_2"  label="Mahsulotlarim" pathname={pathname} onClick={onClose} />
                    <MobileLink href="/seller/orders"    icon="shopping_bag" label="Buyurtmalar"  pathname={pathname} onClick={onClose} />
                    <MobileLink href="/seller/wallet"    icon="wallet"       label="Hamyon"       pathname={pathname} onClick={onClose} />
                </>
            ) : (
                links.map(({ href, label, icon }) => (
                    <MobileLink key={href} href={href} icon={icon} label={label} pathname={pathname} onClick={onClose} />
                ))
            )}

            <div className="mt-2 border-t border-[#c1c9bf]/20 pt-2">
                {isLoggedIn ? (
                    <Link
                        href={isSeller ? "/seller" : "/profile"}
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-[#325f3f]/8 transition-colors"
                    >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#4a7856] text-[13px] font-bold text-white">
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
                        className="flex items-center gap-3 rounded-xl bg-[#325f3f] px-4 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#225031]"
                    >
                        <span className="material-symbols-outlined text-[20px]">login</span>
                        Kirish
                    </Link>
                )}
            </div>
        </div>
    );
};

function MobileLink({
    href, icon, label, pathname, onClick,
}: {
    href: string; icon: string; label: string; pathname: string; onClick: () => void;
}) {
    const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
        <Link
            href={href}
            onClick={onClick}
            className={cx(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-semibold transition-colors",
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
}
