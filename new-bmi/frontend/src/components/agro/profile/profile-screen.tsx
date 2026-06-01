"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { FC } from "react";
import { Bell01, ChevronRight, Edit01, Heart, HelpCircle, LogOut01, MarkerPin01, Settings01, ShoppingBag01, Star01 } from "@untitledui/icons";
import { EditProfileModal } from "./edit-profile-modal";
import { getInitials } from "@/utils/get-initials";
import { cx } from "@/utils/cx";

const ROLE_LABELS: Record<string, string> = {
    buyer: "Xaridor",
    seller: "Sotuvchi",
    super_admin: "Administrator",
    moderator: "Moderator",
    delivery_man: "Yetkazib beruvchi",
};

type StatCardProps = { icon: FC<{ className?: string }>; value: string; label: string };

const StatCard = ({ icon: Icon, value, label }: StatCardProps) => (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#325f3f]/10">
            <Icon className="size-5 text-[#325f3f]" />
        </div>
        <span className="text-[22px] font-bold text-primary">{value}</span>
        <span className="text-center text-[11px] font-medium text-tertiary">{label}</span>
    </div>
);

type MenuItemProps = {
    icon: FC<{ className?: string }>;
    label: string;
    sublabel?: string;
    danger?: boolean;
    onClick?: () => void;
};

const MenuItem = ({ icon: Icon, label, sublabel, danger, onClick }: MenuItemProps) => (
    <button
        onClick={onClick}
        className={cx(
            "flex w-full cursor-pointer items-center gap-4 px-5 py-4 transition-colors",
            danger ? "hover:bg-red-50" : "hover:bg-[#325f3f]/5",
        )}
    >
        <div
            className={cx(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                danger ? "bg-red-50" : "bg-[#325f3f]/10",
            )}
        >
            <Icon className={cx("size-5", danger ? "text-red-500" : "text-[#325f3f]")} />
        </div>
        <div className="flex-1 text-left">
            <p className={cx("text-[14px] font-semibold", danger ? "text-red-600" : "text-primary")}>{label}</p>
            {sublabel && <p className="mt-0.5 text-[12px] text-tertiary">{sublabel}</p>}
        </div>
        {!danger && <ChevronRight className="size-4 shrink-0 text-fg-quaternary" />}
    </button>
);

const Divider = () => <div className="mx-5 h-px bg-[#e8eae8]" />;

const MenuSection = ({ heading, children }: { heading: string; children: React.ReactNode }) => (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
        <div className="px-5 pt-5 pb-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-tertiary">{heading}</p>
        </div>
        {children}
    </div>
);

export const ProfileScreen = () => {
    const { user } = useCurrentUser();
    const router = useRouter();

    const fullName = user?.full_name ?? "";
    const phone = user?.phone ?? "";
    const role = user?.role ?? "buyer";
    const initials = getInitials(fullName || phone.slice(-4));

    const [editOpen, setEditOpen] = useState(false);

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.replace("/auth");
    };

    return (
        <>
            <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-28 pt-8 md:px-12 md:pb-12">

                {/* ── Desktop: 2-kolumna | Mobile: 1-kolumna ─────────── */}
                <div className="grid gap-6 lg:grid-cols-[380px_1fr]">

                    {/* ── LEFT: Hero + Stats ──────────────────────────── */}
                    <div className="flex flex-col gap-5">

                        {/* Hero card */}
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a3d27] via-[#225031] to-[#2d5a3a] p-8 shadow-xl shadow-[#325f3f]/20">
                            <div
                                className="absolute inset-0 opacity-[0.06]"
                                style={{ backgroundImage: "radial-gradient(#cbfed4 1px,transparent 1px)", backgroundSize: "24px 24px" }}
                            />
                            <div className="absolute -top-20 -right-20 size-56 rounded-full bg-[#4a7856]/25 blur-3xl" />
                            <div className="absolute -bottom-16 -left-16 size-40 rounded-full bg-[#1a3d27]/60 blur-3xl" />

                            <div className="relative z-10 flex flex-col items-center gap-5 text-center">
                                {/* Avatar */}
                                <div className="flex size-24 items-center justify-center rounded-2xl bg-white/15 ring-2 ring-white/20 backdrop-blur-sm">
                                    <span className="font-[family-name:var(--font-montserrat)] text-[28px] font-bold leading-none tracking-tight text-white">
                                        {initials}
                                    </span>
                                </div>

                                {/* Name & phone */}
                                <div className="flex flex-col items-center gap-1">
                                    <div className="flex items-center gap-2">
                                        <h1 className="font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-white">
                                            {fullName || "Ism kiritilmagan"}
                                        </h1>
                                        <button
                                            onClick={() => setEditOpen(true)}
                                            className="flex size-7 items-center justify-center rounded-lg bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
                                            aria-label="Profilni tahrirlash"
                                        >
                                            <Edit01 className="size-3.5" />
                                        </button>
                                    </div>
                                    <p className="text-[14px] text-[#8ecf9c]">{phone}</p>
                                </div>

                                {/* Role badge */}
                                <div className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 ring-1 ring-white/20">
                                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#cbfed4]">
                                        {ROLE_LABELS[role] ?? role}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-3">
                            <StatCard icon={ShoppingBag01} value="0" label="Buyurtmalar" />
                            <StatCard icon={Heart} value="0" label="Sevimlilar" />
                            <StatCard icon={Star01} value="0" label="Sharhlar" />
                        </div>

                        {/* Logout — desktopda left panelda */}
                        <div className="hidden overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 lg:block">
                            <MenuItem
                                icon={LogOut01}
                                label="Tizimdan chiqish"
                                danger
                                onClick={handleLogout}
                            />
                        </div>
                    </div>

                    {/* ── RIGHT: Menu sections ────────────────────────── */}
                    <div className="flex flex-col gap-4">

                        <MenuSection heading="Hisob">
                            <MenuItem icon={ShoppingBag01} label="Buyurtmalarim" sublabel="Barcha buyurtmalarni ko'rish" onClick={() => router.push("/orders")} />
                            <Divider />
                            <MenuItem icon={Heart} label="Sevimlilar" sublabel="Saqlangan mahsulotlar" onClick={() => router.push("/products")} />
                            <Divider />
                            <MenuItem icon={MarkerPin01} label="Manzillarim" sublabel="Yetkazib berish manzillari" onClick={() => router.push("/checkout")} />
                        </MenuSection>

                        <MenuSection heading="Sozlamalar">
                            <MenuItem icon={Settings01} label="Profil sozlamalari" onClick={() => setEditOpen(true)} />
                            <Divider />
                            <MenuItem icon={Bell01} label="Bildirishnomalar" onClick={() => router.push("/products")} />
                            <Divider />
                            <MenuItem icon={HelpCircle} label="Yordam & Aloqa" onClick={() => router.push("/products")} />
                        </MenuSection>

                        {/* Logout — mobileda right panelda */}
                        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20 lg:hidden">
                            <MenuItem
                                icon={LogOut01}
                                label="Tizimdan chiqish"
                                danger
                                onClick={handleLogout}
                            />
                        </div>

                        <p className="text-center text-[11px] text-tertiary lg:text-left">
                            AGRO MARKET v1.0
                        </p>
                    </div>
                </div>
            </main>

            <EditProfileModal
                isOpen={editOpen}
                onClose={() => setEditOpen(false)}
                currentFullName={fullName}
            />
        </>
    );
};
