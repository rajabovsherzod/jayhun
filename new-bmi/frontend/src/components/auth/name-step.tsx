"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useUpdateProfile } from "./hooks/use-update-profile";
import { getInitials } from "@/utils/get-initials";

type Props = { onDone: () => void };

export const NameStep = ({ onDone }: Props) => {
    const [firstName, setFirst] = useState("");
    const [lastName,  setLast]  = useState("");
    const { mutate, isPending, error } = useUpdateProfile();
    const { update: updateSession } = useSession();

    const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
    const isValid  = firstName.trim().length >= 2;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid) return;
        mutate(
            { full_name: fullName },
            {
                onSuccess: async () => {
                    await updateSession({ full_name: fullName });
                    onDone();
                },
            },
        );
    };

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="mb-1 text-3xl select-none">👋</div>
                <h1 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold tracking-tight text-[#0d1412]">
                    Xush kelibsiz!
                </h1>
                <p className="text-[14px] leading-relaxed text-[#64748b]">
                    Ismingizni kiriting — bir marta so'raymiz.
                </p>
            </div>

            {/* Fields */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#334155]">
                        Ism <span className="text-[#e53e3e]">*</span>
                    </label>
                    <input
                        type="text"
                        autoFocus
                        autoComplete="given-name"
                        placeholder="Masalan: Jasur"
                        value={firstName}
                        onChange={(e) => setFirst(e.target.value)}
                        className={`
                            w-full rounded-xl border-2 bg-white px-4 py-3
                            text-[15px] text-[#0d1412] placeholder:text-[#cbd5e1]
                            outline-none transition-all duration-150
                            ${firstName.length > 0 && !isValid
                                ? "border-red-300 ring-2 ring-red-100"
                                : "border-[#e2e8f0] focus:border-[#325f3f] focus:ring-2 focus:ring-[#325f3f]/10"
                            }
                        `}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#334155]">
                        Familiya
                        <span className="ml-1.5 text-[11px] font-normal text-[#94a3b8]">ixtiyoriy</span>
                    </label>
                    <input
                        type="text"
                        autoComplete="family-name"
                        placeholder="Masalan: Toshmatov"
                        value={lastName}
                        onChange={(e) => setLast(e.target.value)}
                        className="
                            w-full rounded-xl border-2 border-[#e2e8f0] bg-white px-4 py-3
                            text-[15px] text-[#0d1412] placeholder:text-[#cbd5e1]
                            outline-none transition-all duration-150
                            focus:border-[#325f3f] focus:ring-2 focus:ring-[#325f3f]/10
                        "
                    />
                </div>
            </div>

            {/* Avatar preview */}
            {isValid && (
                <div className="flex items-center gap-3 rounded-xl bg-[#f0fdf4] px-4 py-3 border border-[#bbf7d0]">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#325f3f] text-white text-[13px] font-bold">
                        {getInitials(fullName)}
                    </div>
                    <p className="text-[14px] font-semibold text-[#166534]">{fullName}</p>
                </div>
            )}

            {apiError && (
                <p className="text-[13px] text-red-500">{apiError}</p>
            )}

            <div className="flex flex-col gap-2">
                <button
                    type="submit"
                    disabled={!isValid || isPending}
                    className="
                        w-full rounded-xl bg-[#325f3f] py-3.5 text-[15px] font-semibold text-white
                        transition-all duration-150 hover:bg-[#225031]
                        disabled:opacity-50 disabled:cursor-not-allowed
                    "
                >
                    {isPending ? "Saqlanmoqda…" : "Davom etish →"}
                </button>

                <button
                    type="button"
                    onClick={onDone}
                    className="text-center text-[13px] text-[#94a3b8] hover:text-[#64748b] transition-colors py-1"
                >
                    Hozircha o'tkazib yuborish
                </button>
            </div>
        </form>
    );
};
