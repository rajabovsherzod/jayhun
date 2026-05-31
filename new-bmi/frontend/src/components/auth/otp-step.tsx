"use client";

import { useState, useEffect } from "react";
import { PinInput } from "@/components/base/input/pin-input";
import { useVerifyOtp } from "./hooks/use-verify-otp";
import { useSendOtp } from "./hooks/use-send-otp";
import { toApiPhone } from "@/utils/phone-mask";

type Props = {
    phone: string;
    role?: string;
    onBack: () => void;
    onSuccess: (isNew: boolean, role: string) => void;
};

const RESEND_SECONDS = 60;

export const OtpStep = ({ phone, role = "buyer", onBack, onSuccess }: Props) => {
    const [otp, setOtp]           = useState("");
    const [countdown, setCount]   = useState(RESEND_SECONDS);
    const [verified, setVerified] = useState(false);

    const { mutate: verify, isPending, error } = useVerifyOtp();
    const { mutate: resend, isPending: resending } = useSendOtp();

    useEffect(() => {
        if (countdown <= 0) return;
        const t = setTimeout(() => setCount((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [countdown]);

    const handleChange = (value: string) => {
        setOtp(value);
        if (value.length === 6 && !isPending) {
            verify(
                { phone: toApiPhone(phone), otp: value, role },
                {
                    onSuccess: ({ isNew, role: resolvedRole }) => {
                        setVerified(true);
                        setTimeout(() => onSuccess(isNew, resolvedRole), 350);
                    },
                    onError: () => setOtp(""),
                },
            );
        }
    };

    const handleResend = () => {
        resend(
            { phone: toApiPhone(phone) },
            { onSuccess: () => { setOtp(""); setCount(RESEND_SECONDS); } },
        );
    };

    const apiError   = (error as any)?.response?.data?.message as string | undefined;
    const isOtpError = !!apiError || error?.message === "OTP_INVALID";
    const errMsg     = apiError ?? (isOtpError ? "Kod noto'g'ri, qaytadan urinib ko'ring" : undefined);

    const pad = (n: number) => String(n).padStart(2, "0");

    return (
        <div className="flex flex-col gap-7">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#e6f4ea]">
                    <span className="material-symbols-outlined icon-fill text-[#325f3f] text-[20px]">sms</span>
                </div>
                <h1 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold tracking-tight text-[#0d1412]">
                    Kodni kiriting
                </h1>
                <p className="text-[14px] leading-relaxed text-[#64748b]">
                    <span className="font-semibold text-[#1a2e1e]">{phone}</span>‌ raqamiga
                    6 xonali tasdiqlash kodi yuborildi.
                </p>
            </div>

            {/* PIN input */}
            <div className="flex flex-col items-center gap-2">
                <PinInput size="sm" invalid={isOtpError}>
                    <PinInput.Label className="sr-only">Tasdiqlash kodi</PinInput.Label>
                    <PinInput.Group
                        maxLength={6}
                        value={otp}
                        onChange={handleChange}
                        className={verified || isPending ? "pointer-events-none opacity-60" : ""}
                    >
                        <PinInput.Slot index={0} />
                        <PinInput.Slot index={1} />
                        <PinInput.Slot index={2} />
                        <PinInput.Separator />
                        <PinInput.Slot index={3} />
                        <PinInput.Slot index={4} />
                        <PinInput.Slot index={5} />
                    </PinInput.Group>
                    {errMsg && (
                        <PinInput.Description isInvalid>{errMsg}</PinInput.Description>
                    )}
                </PinInput>

                {isPending && (
                    <p className="text-[13px] text-[#4a7856] animate-pulse">Tekshirilmoqda…</p>
                )}
                {verified && (
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#16a34a]">
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Tasdiqlandi
                    </p>
                )}
            </div>

            {/* Bottom actions */}
            <div className="flex flex-col gap-3">
                {/* Resend row */}
                <div className="flex items-center justify-between">
                    {countdown > 0 ? (
                        <p className="text-[13px] text-[#94a3b8]">
                            Qayta yuborish:{" "}
                            <span className="font-semibold tabular-nums text-[#475569]">
                                00:{pad(countdown)}
                            </span>
                        </p>
                    ) : (
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending}
                            className="text-[13px] font-medium text-[#325f3f] hover:text-[#225031] disabled:opacity-50 transition-colors"
                        >
                            {resending ? "Yuborilmoqda…" : "↻  Qayta yuborish"}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onBack}
                        className="text-[13px] text-[#94a3b8] hover:text-[#475569] transition-colors"
                    >
                        ← Raqamni o'zgartirish
                    </button>
                </div>

                {/* Terms */}
                <p className="text-center text-[11.5px] leading-relaxed text-[#94a3b8]">
                    Kirish orqali{" "}
                    <a href="/terms" className="text-[#64748b] underline-offset-2 hover:underline">
                        Foydalanish shartlari
                    </a>{" "}
                    va{" "}
                    <a href="/privacy" className="text-[#64748b] underline-offset-2 hover:underline">
                        Maxfiylik siyosati
                    </a>
                    ga rozilik bildirasiz.
                </p>
            </div>
        </div>
    );
};
