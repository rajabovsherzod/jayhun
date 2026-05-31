"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import { shopApi } from "@/lib/seller-api";

const STEPS = [
    { label: "Ariza yuborildi",   done: true,  active: false },
    { label: "Ko'rib chiqilmoqda", done: false, active: true  },
    { label: "Tasdiqlandi",       done: false, active: false  },
];

export default function PendingPage() {
    const router = useRouter();

    const { data: shop, isLoading, dataUpdatedAt } = useQuery({
        queryKey: ["my-shop"],
        queryFn: shopApi.getMyShop,
        refetchInterval: 30_000,
        retry: 1,
    });

    useEffect(() => {
        if (isLoading) return;
        if (shop?.status === "active") { router.replace("/seller"); return; }
        if (!shop) router.replace("/seller/onboarding");
    }, [shop, isLoading, router]);

    const lastChecked = dataUpdatedAt
        ? new Date(dataUpdatedAt).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })
        : null;

    return (
        <div className="flex h-dvh overflow-hidden">

            {/* ── LEFT — dark panel ── */}
            <div className="relative hidden w-[42%] flex-col overflow-hidden bg-gradient-to-br from-[#1a3d27] via-[#225031] to-[#2d5a3a] lg:flex">
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{ backgroundImage: "radial-gradient(#cbfed4 1px,transparent 1px)", backgroundSize: "26px 26px" }}
                />
                <div className="absolute -top-40 -left-40 size-[420px] rounded-full bg-[#4a7856]/20 blur-3xl" />
                <div className="absolute -bottom-40 -right-20 size-[380px] rounded-full bg-[#1a3d27]/50 blur-3xl" />

                <div className="relative z-10 flex h-full flex-col justify-between p-10">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                            <span className="material-symbols-outlined icon-fill text-white text-[20px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[17px] font-bold tracking-tight text-white">
                            AGRO MARKET
                        </span>
                    </div>

                    {/* Center content */}
                    <div className="flex flex-col items-center gap-6 text-center">
                        {/* Icon */}
                        <div className="relative flex size-20 items-center justify-center rounded-[24px] bg-white/10 ring-1 ring-white/20">
                            <div className="absolute inset-0 animate-ping rounded-[24px] bg-white/5" style={{ animationDuration: "3s" }} />
                            <span className="material-symbols-outlined icon-fill text-[40px] text-[#cbfed4]">hourglass_top</span>
                        </div>

                        <div>
                            <p className="font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-white">
                                Tekshirilmoqda
                            </p>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-[#8ecf9c]">
                                Admin jamoasi do'koningizni<br />ko'rib chiqmoqda
                            </p>
                        </div>

                        {/* Progress steps — compact horizontal */}
                        <div className="flex items-center gap-0">
                            {STEPS.map(({ label, done, active }, i) => (
                                <div key={i} className="flex items-center">
                                    <div className="flex flex-col items-center gap-1.5">
                                        <div className={[
                                            "flex size-7 items-center justify-center rounded-full text-[11px] font-bold transition-all",
                                            done   ? "bg-[#cbfed4] text-[#225031]" :
                                            active ? "bg-white/20 ring-2 ring-white/40 text-white" :
                                                     "bg-white/8 text-white/30",
                                        ].join(" ")}>
                                            {done
                                                ? <span className="material-symbols-outlined text-[13px]">check</span>
                                                : i + 1
                                            }
                                        </div>
                                        <span className={[
                                            "text-[10px] font-semibold whitespace-nowrap",
                                            done ? "text-[#cbfed4]" : active ? "text-white" : "text-white/30",
                                        ].join(" ")}>
                                            {label}
                                        </span>
                                    </div>
                                    {i < STEPS.length - 1 && (
                                        <div className={[
                                            "mx-2 mb-4 h-px w-10 rounded-full",
                                            done ? "bg-[#cbfed4]/50" : "bg-white/15",
                                        ].join(" ")} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sign out */}
                    <button
                        onClick={() => signOut({ callbackUrl: "/auth" })}
                        className="flex items-center gap-2 text-[12px] text-white/40 transition-colors hover:text-white/70"
                    >
                        <span className="material-symbols-outlined text-[15px]">logout</span>
                        Boshqa akkaunt
                    </button>
                </div>
            </div>

            {/* ── RIGHT — light panel ── */}
            <div className="flex flex-1 flex-col overflow-hidden bg-[#f4fafd]">

                {/* Mobile header */}
                <header className="flex shrink-0 items-center justify-between border-b border-[#c1c9bf]/20 bg-white px-5 py-3.5 lg:hidden">
                    <div className="flex items-center gap-2">
                        <div className="flex size-7 items-center justify-center rounded-lg bg-[#325f3f]">
                            <span className="material-symbols-outlined icon-fill text-white text-[15px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[14px] font-bold text-[#325f3f]">
                            AGRO MARKET
                        </span>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: "/auth" })}
                        className="text-[12px] font-semibold text-[#636E72] hover:text-[#161d1f] transition-colors"
                    >
                        Chiqish
                    </button>
                </header>

                {/* Content — no scroll, centered */}
                <div className="flex flex-1 flex-col items-center justify-center px-6">
                    <div className="flex w-full max-w-[380px] flex-col gap-5">

                        {/* Title */}
                        <div>
                            <h1 className="font-[family-name:var(--font-montserrat)] text-[24px] font-bold text-[#161d1f]">
                                Ariza ko'rib chiqilmoqda
                            </h1>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-[#636E72]">
                                Odatda <strong className="text-[#325f3f]">1–2 ish kuni</strong> ichida javob beriladi. Tasdiqlangandan so'ng avtomatik yo'naltirilasiz.
                            </p>
                        </div>

                        {/* Shop card */}
                        {shop && (
                            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5e9]">
                                        <span className="material-symbols-outlined icon-fill text-[#325f3f] text-[20px]">storefront</span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[14px] font-bold text-[#161d1f]">{shop.name}</p>
                                        <p className="text-[12px] text-[#636E72]">{shop.district}, {shop.region}</p>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-[#fef9e7] px-2.5 py-1 text-[11px] font-semibold text-[#b45309]">
                                        Kutilmoqda
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Steps — vertical, compact */}
                        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#c1c9bf]/20">
                            <div className="flex flex-col gap-0">
                                {STEPS.map(({ label, done, active }, i) => (
                                    <div key={i} className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className={[
                                                "flex size-8 shrink-0 items-center justify-center rounded-full",
                                                done   ? "bg-[#325f3f]" :
                                                active ? "bg-white ring-2 ring-[#325f3f]/30" :
                                                         "bg-[#f0f0f0]",
                                            ].join(" ")}>
                                                {done ? (
                                                    <span className="material-symbols-outlined icon-fill text-[15px] text-white">check</span>
                                                ) : active ? (
                                                    <div className="size-2.5 animate-pulse rounded-full bg-[#325f3f]" />
                                                ) : (
                                                    <div className="size-2 rounded-full bg-[#d0d0d0]" />
                                                )}
                                            </div>
                                            {i < STEPS.length - 1 && (
                                                <div className={[
                                                    "my-1 w-px flex-1 rounded-full",
                                                    done ? "bg-[#325f3f]/30" : "bg-[#e8eae8]",
                                                ].join(" ")} style={{ minHeight: 20 }} />
                                            )}
                                        </div>
                                        <div className={i < STEPS.length - 1 ? "pb-5 pt-1" : "pt-1"}>
                                            <p className={[
                                                "text-[13px] font-semibold",
                                                done ? "text-[#325f3f]" : active ? "text-[#161d1f]" : "text-[#c1c9bf]",
                                            ].join(" ")}>
                                                {label}
                                                {active && (
                                                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-1.5 py-0.5 text-[9px] font-bold text-[#325f3f]">
                                                        <span className="size-1 rounded-full bg-[#325f3f]" />
                                                        faol
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Refresh status */}
                        <div className="flex items-center justify-center gap-2 text-[12px] text-[#a0adb4]">
                            <span className="size-1.5 animate-pulse rounded-full bg-[#325f3f]" />
                            {lastChecked ? `${lastChecked} da tekshirildi` : "Har 30 soniyada tekshiriladi"}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
