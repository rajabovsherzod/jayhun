"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PhoneStep } from "./phone-step";
import { OtpStep } from "./otp-step";
import { NameStep } from "./name-step";

type Step = "phone" | "otp" | "name";

const TRUST_ITEMS = [
    { icon: "eco",            text: "100% organik mahsulotlar" },
    { icon: "verified",       text: "Tasdiqlangan fermerlar" },
    { icon: "local_shipping", text: "Tez va ishonchli yetkazish" },
];

export const AuthScreen = () => {
    const [step, setStep]     = useState<Step>("phone");
    const [phone, setPhone]   = useState("+998");
    const [role, setRole]     = useState<"buyer" | "seller">("buyer");
    const router = useRouter();
    const { data: session } = useSession();

    const [resolvedRole, setResolvedRole] = useState<string>("buyer");

    const redirectByRole = (role: string) => {
        const SELLER_ROLES = ["seller", "super_admin", "moderator"];
        if (SELLER_ROLES.includes(role)) router.replace("/seller");
        else router.replace("/");
    };

    const handleOtpSuccess = (isNew: boolean, role: string) => {
        setResolvedRole(role);
        const SELLER_ROLES = ["seller", "super_admin", "moderator"];
        if (SELLER_ROLES.includes(role)) {
            if (isNew) router.replace("/seller/onboarding");
            else router.replace("/seller");
            return;
        }
        if (isNew) setStep("name");
        else redirectByRole(role);
    };

    // Two-step indicator (name step has no indicator)
    const stepIndex = step === "phone" ? 0 : 1;

    return (
        <div className="light-mode flex h-dvh overflow-hidden bg-[#f4fafd] font-[family-name:var(--font-plus-jakarta-sans)]">

            {/* ── LEFT panel ─────────────────────────────────────────── */}
            <div className="relative hidden h-full flex-col overflow-hidden bg-gradient-to-br from-[#1a3d27] via-[#225031] to-[#2d5a3a] lg:flex lg:w-[50%]">
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{ backgroundImage: "radial-gradient(#cbfed4 1px,transparent 1px)", backgroundSize: "28px 28px" }}
                />
                <div className="absolute -top-32 -left-32 size-96 rounded-full bg-[#4a7856]/30 blur-3xl" />
                <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-[#1a3d27]/50 blur-3xl" />

                <div className="relative z-10 flex h-full flex-col px-10 py-10">
                    <div className="flex shrink-0 items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/20">
                            <span className="material-symbols-outlined icon-fill text-white text-[22px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[19px] font-bold tracking-tight text-white">
                            AGRO MARKET
                        </span>
                    </div>

                    <div className="relative flex min-h-0 flex-1 items-center justify-center py-10">
                        <div className="absolute size-56 rounded-full bg-[#4a7856]/20 blur-3xl" />
                        <div className="relative rounded-3xl border border-white/10 bg-white/8 p-8 backdrop-blur-sm shadow-2xl">
                            <Image
                                src="/login.svg"
                                alt="AgroMarket"
                                width={300}
                                height={252}
                                className="drop-shadow-[0_8px_30px_rgba(0,0,0,0.3)]"
                                priority
                            />
                        </div>
                    </div>

                    <div className="shrink-0 flex flex-col gap-4">
                        <div>
                            <h2 className="font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-white">
                                Fermadan Dasturxonga
                            </h2>
                            <p className="mt-1 text-[14px] text-[#8ecf9c]">
                                To'g'ridan-to'g'ri, shaffof va ishonchli
                            </p>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {TRUST_ITEMS.map(({ icon, text }) => (
                                <div key={icon} className="flex items-center gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10">
                                        <span className="material-symbols-outlined icon-fill text-[#cbfed4] text-[15px]">{icon}</span>
                                    </div>
                                    <span className="text-[14px] font-medium text-[#cbfed4]">{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── RIGHT panel ────────────────────────────────────────── */}
            <div className="flex h-full flex-1 flex-col overflow-hidden">
                {/* Mobile header */}
                <div className="flex shrink-0 items-center gap-2.5 border-b border-neutral-100 px-6 py-4 lg:hidden">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-[#325f3f]">
                        <span className="material-symbols-outlined icon-fill text-white text-[18px]">eco</span>
                    </div>
                    <span className="font-[family-name:var(--font-montserrat)] text-[16px] font-bold text-[#325f3f]">
                        AGRO MARKET
                    </span>
                </div>

                <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-12">
                    <div className="w-full max-w-[400px]">

                        {/* Step indicator — only for phone/otp */}
                        {step !== "name" && (
                            <div className="mb-8 flex gap-2">
                                {["Raqam", "Tasdiqlash"].map((label, i) => (
                                    <div key={label} className="flex flex-1 flex-col gap-1.5">
                                        <div className={`
                                            h-1 w-full rounded-full transition-all duration-400
                                            ${i < stepIndex ? "bg-[#22c55e]"
                                              : i === stepIndex ? "bg-[#325f3f]"
                                              : "bg-[#e2e8f0]"}
                                        `} />
                                        <span className={`
                                            text-[10px] font-semibold uppercase tracking-wider
                                            ${i === stepIndex ? "text-[#325f3f]" : "text-[#cbd5e1]"}
                                        `}>
                                            {label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Forms */}
                        {step === "phone" && (
                            <PhoneStep
                                phone={phone}
                                onChange={setPhone}
                                onSuccess={() => setStep("otp")}
                                role={role}
                                onRoleChange={setRole}
                            />
                        )}

                        {step === "otp" && (
                            <OtpStep
                                phone={phone}
                                role={role}
                                onBack={() => setStep("phone")}
                                onSuccess={handleOtpSuccess}
                            />
                        )}

                        {step === "name" && (
                            <NameStep onDone={() => redirectByRole(resolvedRole)} />
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};
