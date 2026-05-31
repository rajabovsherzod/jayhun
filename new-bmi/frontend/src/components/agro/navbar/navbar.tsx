"use client";

import { useState } from "react";
import Link from "next/link";
import { NavLinks } from "./nav-links";
import { NavActions } from "./nav-actions";
import { MobileMenu } from "./mobile-menu";

export type NavbarProps = {
    cartCount?: number;
    notifCount?: number;
};

export const Navbar = ({ cartCount = 0, notifCount = 0 }: NavbarProps) => {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            <header className="agro-nav-backdrop sticky top-0 z-50 w-full border-b border-[#c1c9bf]/20 shadow-ambient">
                <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between px-4 md:px-12">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 select-none">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#325f3f]">
                            <span className="material-symbols-outlined icon-fill text-white text-[18px]">eco</span>
                        </div>
                        <span
                            className="font-[family-name:var(--font-montserrat)] text-[18px] font-bold tracking-tight text-[#325f3f]"
                        >
                            AGRO MARKET
                        </span>
                    </Link>

                    {/* Desktop nav links — centered */}
                    <NavLinks className="hidden md:flex" />

                    {/* Desktop actions */}
                    <NavActions
                        cartCount={cartCount}
                        notifCount={notifCount}
                        className="hidden md:flex"
                    />

                    {/* Mobile: cart + hamburger */}
                    <div className="flex items-center gap-1 md:hidden">
                        <Link
                            href="/cart"
                            className="relative p-2 text-[#325f3f] hover:bg-[#325f3f]/8 rounded-full transition-colors"
                        >
                            <span className="material-symbols-outlined text-[22px]">shopping_cart</span>
                            {cartCount > 0 && (
                                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-[#814637] text-[9px] font-bold text-white">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                        <button
                            onClick={() => setMobileOpen((v) => !v)}
                            className="p-2 text-[#325f3f] hover:bg-[#325f3f]/8 rounded-full transition-colors"
                            aria-label="Menyu"
                        >
                            <span className="material-symbols-outlined text-[22px]">
                                {mobileOpen ? "close" : "menu"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Mobile slide-down menu */}
                {mobileOpen && (
                    <MobileMenu onClose={() => setMobileOpen(false)} />
                )}
            </header>
        </>
    );
};
