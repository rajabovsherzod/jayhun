"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/utils/cx";

const NAV_ITEMS = [
    { href: "/",         label: "Home",    icon: "home" },
    { href: "/products", label: "Explore", icon: "search" },
    { href: "/cart",     label: "Savat",   icon: "shopping_basket" },
    { href: "/profile",  label: "Profil",  icon: "person" },
] as const;

export const BottomNav = () => {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 z-50 w-full md:hidden">
            {/* Frosted glass backdrop */}
            <div className="absolute inset-0 bg-white/85 backdrop-blur-xl border-t border-[#c1c9bf]/20 shadow-[0_-4px_20px_rgba(50,95,63,0.08)]" />

            <div className="relative z-10 flex items-center justify-around px-2 py-2 safe-b">
                {NAV_ITEMS.map(({ href, label, icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cx(
                                "flex flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-2 transition-all",
                                isActive
                                    ? "bg-[#325f3f]/10 text-[#325f3f]"
                                    : "text-[#414941] hover:text-[#325f3f]",
                            )}
                        >
                            <span className={cx("material-symbols-outlined text-[22px]", isActive && "icon-fill")}>
                                {icon}
                            </span>
                            <span className={cx("text-[10px] font-semibold", isActive ? "text-[#325f3f]" : "text-[#636E72]")}>
                                {label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};
