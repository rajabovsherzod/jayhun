"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/utils/cx";

const LINKS = [
    { href: "/",         label: "Marketplace" },
    { href: "/products", label: "Mahsulotlar" },
    { href: "/farmers",  label: "Fermerlar" },
    { href: "/prices",   label: "Narxlar" },
] as const;

export const NavLinks = ({ className }: { className?: string }) => {
    const pathname = usePathname();

    return (
        <nav className={cx("items-center gap-1", className)}>
            {LINKS.map(({ href, label }) => {
                const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                    <Link
                        key={href}
                        href={href}
                        className={cx(
                            "relative px-3 py-2 rounded-lg text-[13px] font-semibold tracking-wide transition-colors",
                            "font-[family-name:var(--font-plus-jakarta-sans)]",
                            isActive
                                ? "text-[#325f3f] bg-[#325f3f]/8"
                                : "text-[#414941] hover:text-[#325f3f] hover:bg-[#325f3f]/6",
                        )}
                    >
                        {label}
                        {isActive && (
                            <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[#325f3f]" />
                        )}
                    </Link>
                );
            })}
        </nav>
    );
};
