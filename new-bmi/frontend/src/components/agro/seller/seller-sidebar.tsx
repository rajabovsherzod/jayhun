"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { FC } from "react";
import {
    BarChart01,
    Building01,
    ClipboardCheck,
    LogOut01,
    Menu01,
    Package,
    Wallet01,
    XClose,
    Shield01,
    AlertCircle,
    Star01,
    Bell01,
    MessageChatCircle,
} from "@untitledui/icons";
import { UnreadBadge } from "@/components/agro/chat/unread-badge";
import { getInitials } from "@/utils/get-initials";
import { cx } from "@/utils/cx";

type NavItem = {
    href: string;
    label: string;
    icon: FC<{ className?: string }>;
    adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
    { href: "/seller",               label: "Dashboard",          icon: BarChart01 },
    { href: "/seller/products",      label: "Mahsulotlar",        icon: Package },
    { href: "/seller/orders",        label: "Buyurtmalar",        icon: ClipboardCheck },
    { href: "/seller/chat",          label: "Xabarlar",           icon: MessageChatCircle },
    { href: "/seller/reviews",       label: "Sharhlar",           icon: Star01 },
    { href: "/seller/complaints",    label: "Shikoyatlar",        icon: AlertCircle },
    { href: "/seller/notifications", label: "Bildirishnomalar",   icon: Bell01 },
    { href: "/seller/shop",          label: "Do'konim",           icon: Building01 },
    { href: "/seller/wallet",        label: "Hamyon",             icon: Wallet01 },
];

const ADMIN_ITEMS: NavItem[] = [
    { href: "/seller/admin/shops",       label: "Fermerlar",    icon: Shield01,   adminOnly: true },
    { href: "/seller/admin/products",    label: "Mahsulot tasdiqlash", icon: Package, adminOnly: true },
    { href: "/seller/admin/complaints",  label: "Shikoyatlar",  icon: AlertCircle, adminOnly: true },
    { href: "/seller/admin/withdrawals", label: "Chiqarishlar", icon: Wallet01,   adminOnly: true },
];

const ADMIN_ROLES = new Set(["super_admin", "moderator"]);

const NavLink = ({ item, isActive, onClick }: { item: NavItem; isActive: boolean; onClick?: () => void }) => (
    <Link
        href={item.href}
        onClick={onClick}
        className={cx(
            "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-100",
            isActive
                ? "bg-[#325f3f] text-white shadow-sm"
                : "text-[#4a6858] hover:bg-[#325f3f]/8 hover:text-[#325f3f]",
        )}
    >
        <item.icon
            className={cx(
                "size-[18px] shrink-0 transition-inherit-all",
                isActive ? "text-white" : "text-[#4a6858] group-hover:text-[#325f3f]",
            )}
        />
        <span className="flex-1">{item.label}</span>
        {item.href === "/seller/chat" && <UnreadBadge />}
    </Link>
);

const UserCard = ({ name, phone, role }: { name: string; phone: string; role: string }) => {
    const initials = getInitials(name || phone.slice(-4));
    return (
        <div className="flex items-center gap-3 rounded-xl bg-[#f4fafd] p-3 ring-1 ring-[#c1c9bf]/20">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#325f3f] text-[12px] font-bold text-white">
                {initials}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-primary">{name || phone}</p>
                <p className="text-[10px] font-medium text-tertiary capitalize">{role === "seller" ? "Fermer" : role}</p>
            </div>
        </div>
    );
};

export const SellerSidebar = () => {
    const pathname = usePathname();
    const { data: session } = useSession();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);

    const fullName = session?.user?.full_name ?? "";
    const phone = session?.user?.phone ?? "";
    const role = session?.user?.role ?? "seller";
    const isAdmin = ADMIN_ROLES.has(role);

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.replace("/auth");
    };

    const isActive = (href: string) =>
        href === "/seller" ? pathname === "/seller" : pathname.startsWith(href);

    const SidebarContent = ({ onClose }: { onClose?: () => void }) => (
        <>
            {/* Logo */}
            <Link href="/seller" onClick={onClose} className="flex shrink-0 items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-xl bg-[#325f3f]">
                    <span className="material-symbols-outlined icon-fill text-white text-[18px]">eco</span>
                </div>
                <div>
                    <p className="font-[family-name:var(--font-montserrat)] text-[14px] font-bold leading-tight text-[#325f3f]">
                        AGRO MARKET
                    </p>
                    <p className="text-[9px] font-semibold uppercase tracking-widest text-[#4a7856]">
                        {isAdmin ? "Admin Panel" : "Fermer Panel"}
                    </p>
                </div>
            </Link>

            {/* Main nav */}
            <nav className="flex flex-col gap-0.5">
                {NAV_ITEMS.map((item) => (
                    <NavLink key={item.href} item={item} isActive={isActive(item.href)} onClick={onClose} />
                ))}
            </nav>

            {/* Admin nav */}
            {isAdmin && (
                <>
                    <div className="border-t border-[#e8eae8] pt-3">
                        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-tertiary">
                            Admin
                        </p>
                        {ADMIN_ITEMS.map((item) => (
                            <NavLink key={item.href} item={item} isActive={isActive(item.href)} onClick={onClose} />
                        ))}
                    </div>
                </>
            )}

            {/* Spacer */}
            <div className="flex-1" />

            {/* User card */}
            <div className="flex shrink-0 flex-col gap-2">
                <UserCard name={fullName} phone={phone} role={role} />
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-red-500 hover:bg-red-50 transition-colors"
                >
                    <LogOut01 className="size-[18px]" />
                    Tizimdan chiqish
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* ── Mobile top bar ── */}
            <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#c1c9bf]/20 bg-white/90 px-4 backdrop-blur-sm lg:hidden">
                <Link href="/seller" className="flex items-center gap-2">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-[#325f3f]">
                        <span className="material-symbols-outlined icon-fill text-white text-[15px]">eco</span>
                    </div>
                    <span className="font-[family-name:var(--font-montserrat)] text-[13px] font-bold text-[#325f3f]">
                        AGRO MARKET
                    </span>
                </Link>
                <button
                    onClick={() => setMobileOpen((v) => !v)}
                    className="flex size-9 items-center justify-center rounded-xl text-[#325f3f] hover:bg-[#325f3f]/8"
                >
                    {mobileOpen ? <XClose className="size-5" /> : <Menu01 className="size-5" />}
                </button>
            </header>

            {/* ── Mobile overlay ── */}
            {mobileOpen && (
                <div className="fixed inset-0 z-30 lg:hidden">
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                    <div className="absolute top-14 left-0 flex h-[calc(100dvh-56px)] w-72 flex-col gap-5 overflow-y-auto bg-white p-5 shadow-2xl">
                        <SidebarContent onClose={() => setMobileOpen(false)} />
                    </div>
                </div>
            )}

            {/* ── Desktop sidebar — h-full because parent is h-dvh ── */}
            <aside className="hidden h-full w-60 shrink-0 flex-col gap-5 border-r border-[#c1c9bf]/20 bg-white p-5 lg:flex">
                <SidebarContent />
            </aside>
        </>
    );
};
