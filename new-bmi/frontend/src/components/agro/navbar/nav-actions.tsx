"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/base/buttons/button";
import { LogIn01, LayoutAlt01 } from "@untitledui/icons";
import { getInitials } from "@/utils/get-initials";
import { cx } from "@/utils/cx";

const SELLER_ROLES = new Set(["seller", "super_admin", "moderator"]);

type NavActionsProps = {
    cartCount?: number;
    notifCount?: number;
    className?: string;
};

export const NavActions = ({ cartCount = 0, notifCount = 0, className }: NavActionsProps) => {
    const { data: session, status } = useSession();
    const isLoggedIn = status === "authenticated" && !!session;
    const isSeller = isLoggedIn && SELLER_ROLES.has(session.user?.role ?? "");
    const isBuyer = isLoggedIn && session.user?.role === "buyer";
    const initials = getInitials(session?.user?.full_name ?? session?.user?.phone?.slice(-4));

    return (
        <div className={cx("items-center gap-1", className)}>
            {/* Buyer: orders icon */}
            {isBuyer && (
                <Link
                    href="/orders"
                    className="relative p-2 text-[#414941] hover:text-[#325f3f] hover:bg-[#325f3f]/8 rounded-full transition-colors"
                    title="Buyurtmalarim"
                >
                    <span className="material-symbols-outlined text-[20px]">receipt_long</span>
                </Link>
            )}

            {/* Notifications */}
            {isLoggedIn && (
                <button className="relative p-2 text-[#414941] hover:text-[#325f3f] hover:bg-[#325f3f]/8 rounded-full transition-colors">
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                    {notifCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#814637] ring-2 ring-white" />
                    )}
                </button>
            )}

            {/* Cart — only for buyers/guests */}
            {!isSeller && (
                <Link
                    href="/cart"
                    className="relative p-2 text-[#414941] hover:text-[#325f3f] hover:bg-[#325f3f]/8 rounded-full transition-colors"
                >
                    <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
                    {cartCount > 0 && (
                        <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#325f3f] text-[9px] font-bold text-white">
                            {cartCount}
                        </span>
                    )}
                </Link>
            )}

            <div className="mx-1 h-6 w-px bg-[#c1c9bf]/40" />

            {isLoggedIn ? (
                isSeller ? (
                    <div className="flex items-center gap-2">
                        <Button color="secondary" size="sm" href="/seller" iconLeading={LayoutAlt01}>
                            Dashboard
                        </Button>
                        <Link
                            href="/seller"
                            className="flex size-9 items-center justify-center rounded-full bg-[#4a7856] text-white text-[13px] font-bold hover:ring-2 hover:ring-[#325f3f]/30 transition-all"
                        >
                            {initials}
                        </Link>
                    </div>
                ) : (
                    <Link
                        href="/profile"
                        className="flex size-9 items-center justify-center rounded-full bg-[#4a7856] text-white text-[13px] font-bold hover:ring-2 hover:ring-[#325f3f]/30 transition-all"
                        title="Profil"
                    >
                        {initials}
                    </Link>
                )
            ) : (
                <Button color="primary" size="sm" href="/auth" iconLeading={LogIn01}>
                    Kirish
                </Button>
            )}
        </div>
    );
};
