"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { chatApi } from "@/lib/chat-api";
import { qk } from "@/lib/query-keys";
import { cx } from "@/utils/cx";

const PUBLIC_ITEMS = [
    { href: "/",         label: "Bosh sahifa", icon: "home" },
    { href: "/products", label: "Mahsulotlar", icon: "search" },
    { href: "/cart",     label: "Savat",       icon: "shopping_basket" },
    { href: "/profile",  label: "Profil",      icon: "person" },
] as const;

const BUYER_ITEMS = [
    { href: "/",             label: "Bosh sahifa", icon: "home",         badge: false },
    { href: "/products",     label: "Mahsulotlar", icon: "search",       badge: false },
    { href: "/cart",         label: "Savat",       icon: "shopping_basket", badge: false },
    { href: "/chat",         label: "Xabarlar",    icon: "chat",         badge: true  },
    { href: "/orders",       label: "Buyurtmalar", icon: "receipt_long", badge: false },
] as const;

function ChatBadge() {
    const { data } = useQuery({
        queryKey: qk.chatUnread(),
        queryFn: chatApi.unreadCount,
        refetchInterval: 10000,
    });
    const count = data?.unread_count ?? 0;
    if (count === 0) return null;
    return (
        <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            {count > 9 ? "9+" : count}
        </span>
    );
}

export const BottomNav = () => {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";

    if (isBuyer) {
        return (
            <nav className="fixed bottom-0 left-0 z-50 w-full md:hidden">
                <div className="absolute inset-0 border-t border-[#c1c9bf]/20 bg-white/90 shadow-[0_-4px_20px_rgba(50,95,63,0.08)] backdrop-blur-xl" />
                <div className="relative z-10 flex items-center justify-around px-1 py-2 safe-b">
                    {BUYER_ITEMS.map(({ href, label, icon, badge }) => {
                        const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={cx(
                                    "relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-2 transition-all",
                                    isActive ? "bg-[#325f3f]/10 text-[#325f3f]" : "text-[#414941]",
                                )}
                            >
                                <span className={cx("material-symbols-outlined text-[22px]", isActive && "icon-fill")}>
                                    {icon}
                                </span>
                                {badge && <ChatBadge />}
                                <span className={cx("text-[10px] font-semibold", isActive ? "text-[#325f3f]" : "text-[#636E72]")}>
                                    {label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        );
    }

    return (
        <nav className="fixed bottom-0 left-0 z-50 w-full md:hidden">
            <div className="absolute inset-0 border-t border-[#c1c9bf]/20 bg-white/90 shadow-[0_-4px_20px_rgba(50,95,63,0.08)] backdrop-blur-xl" />
            <div className="relative z-10 flex items-center justify-around px-1 py-2 safe-b">
                {PUBLIC_ITEMS.map(({ href, label, icon }) => {
                    const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cx(
                                "flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-2 transition-all",
                                isActive ? "bg-[#325f3f]/10 text-[#325f3f]" : "text-[#414941]",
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
