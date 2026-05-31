"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { signOut } from "next-auth/react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { shopApi } from "@/lib/seller-api";
import { api } from "@/lib/api-client";

const REGIONS = [
    "Toshkent", "Toshkent viloyati", "Samarqand", "Buxoro", "Farg'ona",
    "Andijon", "Namangan", "Qashqadaryo", "Surxondaryo", "Xorazm",
    "Navoiy", "Sirdaryo", "Jizzax", "Qoraqalpog'iston",
];

const STEPS = ["Shaxsiy", "Do'kon", "Manzil"];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);

    // If shop already exists, redirect immediately
    const { data: shop, isLoading: shopLoading } = useQuery({
        queryKey: ["my-shop"],
        queryFn: shopApi.getMyShop,
        retry: false,
        staleTime: 60_000,
    });

    useEffect(() => {
        if (shopLoading) return;
        if (shop?.status === "active") router.replace("/seller");
        else if (shop?.status === "pending") router.replace("/seller/pending");
    }, [shop, shopLoading, router]);
    const [fullName, setFullName] = useState("");
    const [form, setForm] = useState({
        name: "", description: "", region: REGIONS[0], district: "", address: "",
    });

    // Don't render form until we know there's no existing shop
    if (shopLoading) return (
        <div className="flex h-dvh items-center justify-center bg-[#f4fafd]">
            <div className="flex flex-col items-center gap-3">
                <div className="size-10 animate-spin rounded-full border-4 border-[#c1c9bf] border-t-[#325f3f]" />
                <p className="text-[13px] text-tertiary">Tekshirilmoqda…</p>
            </div>
        </div>
    );

    const { mutate, isPending, error } = useMutation({
        mutationFn: async () => {
            if (fullName.trim().length >= 2) {
                await api.put("/auth/profile", { full_name: fullName.trim() });
            }
            return shopApi.create(form);
        },
        onSuccess: () => router.replace("/seller/pending"),
    });

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    const canNext0 = fullName.trim().length >= 2;
    const canNext1 = form.name.trim().length >= 2;
    const canSubmit = form.district.trim().length >= 2 && form.address.trim().length >= 5;

    const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

    return (
        <div className="flex h-dvh overflow-hidden">
            {/* ── LEFT PANEL ─────────────────────────────────────── */}
            <div className="relative hidden w-[42%] flex-col overflow-hidden bg-gradient-to-br from-[#1a3d27] via-[#225031] to-[#2d5a3a] lg:flex">
                {/* dot grid */}
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{ backgroundImage: "radial-gradient(#cbfed4 1px,transparent 1px)", backgroundSize: "26px 26px" }}
                />
                <div className="absolute -top-40 -left-40 size-[500px] rounded-full bg-[#4a7856]/20 blur-3xl" />
                <div className="absolute -bottom-40 -right-40 size-[500px] rounded-full bg-[#1a3d27]/40 blur-3xl" />

                <div className="relative z-10 flex h-full flex-col p-10">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                            <span className="material-symbols-outlined icon-fill text-white text-[22px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[18px] font-bold tracking-tight text-white">
                            AGRO MARKET
                        </span>
                    </div>

                    {/* Center content */}
                    <div className="flex flex-1 flex-col items-center justify-center gap-8">
                        {/* Steps indicator */}
                        <div className="flex flex-col gap-4 w-full max-w-[220px]">
                            {STEPS.map((label, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className={`
                                        flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold transition-all
                                        ${i < step ? "bg-[#cbfed4] text-[#225031]" :
                                          i === step ? "bg-white text-[#325f3f]" :
                                          "bg-white/10 text-white/40"}
                                    `}>
                                        {i < step
                                            ? <span className="material-symbols-outlined text-[16px]">check</span>
                                            : i + 1
                                        }
                                    </div>
                                    <div>
                                        <p className={`text-[13px] font-semibold transition-colors ${i === step ? "text-white" : i < step ? "text-[#cbfed4]" : "text-white/40"}`}>
                                            {label}
                                        </p>
                                        <p className={`text-[11px] transition-colors ${i === step ? "text-[#8ecf9c]" : "text-white/25"}`}>
                                            {i === 0 ? "Ism va familiyangiz"
                                             : i === 1 ? "Do'kon / ferma nomi"
                                             : "Joylashuv ma'lumotlari"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Features */}
                        <div className="w-full max-w-[220px] rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                            <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#8ecf9c]">Nima olasiz?</p>
                            {[
                                { icon: "storefront", text: "Shaxsiy onlayn do'kon" },
                                { icon: "bar_chart",  text: "Sotuv statistikasi" },
                                { icon: "payments",   text: "Tez to'lov chiqarish" },
                                { icon: "verified",   text: "Tasdiqlangan fermer" },
                            ].map(({ icon, text }) => (
                                <div key={icon} className="flex items-center gap-2.5 py-2">
                                    <span className="material-symbols-outlined icon-fill text-[#cbfed4] text-[16px]">{icon}</span>
                                    <span className="text-[13px] text-white/80">{text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <button
                        onClick={() => signOut({ callbackUrl: "/auth" })}
                        className="flex items-center gap-2 text-[12px] text-white/40 hover:text-white/70 transition-colors"
                    >
                        <span className="material-symbols-outlined text-[15px]">logout</span>
                        Boshqa akkaunt bilan kirish
                    </button>
                </div>
            </div>

            {/* ── RIGHT PANEL ─────────────────────────────────────── */}
            <div className="flex flex-1 flex-col overflow-hidden bg-[#f4fafd]">
                {/* Mobile header */}
                <div className="flex shrink-0 items-center justify-between border-b border-[#c1c9bf]/20 bg-white px-5 py-3.5 lg:hidden">
                    <div className="flex items-center gap-2">
                        <div className="flex size-7 items-center justify-center rounded-lg bg-[#325f3f]">
                            <span className="material-symbols-outlined icon-fill text-white text-[15px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[14px] font-bold text-[#325f3f]">AGRO MARKET</span>
                    </div>
                    {/* Mobile step dots */}
                    <div className="flex items-center gap-1.5">
                        {STEPS.map((_, i) => (
                            <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-5 bg-[#325f3f]" : i < step ? "w-3 bg-[#325f3f]/40" : "w-1.5 bg-[#c1c9bf]"}`} />
                        ))}
                    </div>
                </div>

                {/* Form area */}
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8">
                    <div className="w-full max-w-[440px]">

                        {apiError && (
                            <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[13px] text-red-600">
                                <span className="material-symbols-outlined text-[16px]">error</span>
                                {apiError}
                            </div>
                        )}

                        {/* STEP 0: Personal info */}
                        {step === 0 && (
                            <div className="flex flex-col gap-6">
                                <div>
                                    <h1 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold text-[#161d1f]">
                                        Salom, xush kelibsiz!
                                    </h1>
                                    <p className="mt-1.5 text-[14px] text-[#414941]">
                                        Avval o'zingiz haqingizni to'ldiring
                                    </p>
                                </div>
                                <div className="flex flex-col gap-4">
                                    <Input
                                        label="Ism va familiya *"
                                        placeholder="Abdullayev Jasur"
                                        value={fullName}
                                        onChange={setFullName}
                                        size="md"
                                    />
                                    <div className="rounded-xl bg-[#e8f5e9]/60 px-4 py-3 text-[12px] text-[#4a7856]">
                                        <span className="font-semibold">💡 Eslatma:</span> Bu ism xaridorlar va admin panelida ko'rinadi.
                                    </div>
                                </div>
                                <Button
                                    color="primary"
                                    size="lg"
                                    isDisabled={!canNext0}
                                    onClick={() => setStep(1)}
                                >
                                    Keyingisi
                                </Button>
                            </div>
                        )}

                        {/* STEP 1: Shop info */}
                        {step === 1 && (
                            <div className="flex flex-col gap-6">
                                <div>
                                    <h1 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold text-[#161d1f]">
                                        Do'kon ma'lumotlari
                                    </h1>
                                    <p className="mt-1.5 text-[14px] text-[#414941]">
                                        Do'kon yoki ferma haqida asosiy ma'lumot
                                    </p>
                                </div>
                                <div className="flex flex-col gap-4">
                                    <Input
                                        label="Do'kon / Ferma nomi *"
                                        placeholder="Yusupov Ferma"
                                        value={form.name}
                                        onChange={set("name")}
                                        size="md"
                                    />
                                    <div>
                                        <label className="mb-1.5 block text-[13px] font-semibold text-[#161d1f]">
                                            Tavsif <span className="font-normal text-[#636E72]">(ixtiyoriy)</span>
                                        </label>
                                        <textarea
                                            placeholder="Do'kon yoki ferma haqida qisqacha..."
                                            value={form.description}
                                            onChange={(e) => set("description")(e.target.value)}
                                            rows={3}
                                            className="w-full resize-none rounded-xl border border-[#c1c9bf]/40 bg-white px-3.5 py-2.5 text-[14px] text-[#161d1f] placeholder:text-[#a0adb4] focus:border-[#325f3f] focus:outline-none focus:ring-1 focus:ring-[#325f3f]/20"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Button color="secondary" size="lg" onClick={() => setStep(0)} className="flex-1">
                                        Orqaga
                                    </Button>
                                    <Button color="primary" size="lg" isDisabled={!canNext1} onClick={() => setStep(2)} className="flex-1">
                                        Keyingisi
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: Location */}
                        {step === 2 && (
                            <div className="flex flex-col gap-6">
                                <div>
                                    <h1 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold text-[#161d1f]">
                                        Joylashuv
                                    </h1>
                                    <p className="mt-1.5 text-[14px] text-[#414941]">
                                        Xaridorlar sizi topishi uchun kerak
                                    </p>
                                </div>
                                <div className="flex flex-col gap-4">
                                    <NativeSelect
                                        label="Viloyat / Shahar *"
                                        options={REGIONS.map((r) => ({ label: r, value: r }))}
                                        value={form.region}
                                        onChange={(e) => set("region")(e.target.value)}
                                        size="md"
                                    />
                                    <Input
                                        label="Tuman *"
                                        placeholder="Yunusobod tumani"
                                        value={form.district}
                                        onChange={set("district")}
                                        size="md"
                                    />
                                    <Input
                                        label="Ko'cha, uy raqami *"
                                        placeholder="Ko'cha 12, uy 5"
                                        value={form.address}
                                        onChange={set("address")}
                                        size="md"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <Button color="secondary" size="lg" onClick={() => setStep(1)} className="flex-1">
                                        Orqaga
                                    </Button>
                                    <Button
                                        color="primary"
                                        size="lg"
                                        isDisabled={!canSubmit || isPending}
                                        isLoading={isPending}
                                        showTextWhileLoading
                                        onClick={() => mutate()}
                                        className="flex-1"
                                    >
                                        Ariza yuborish
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
