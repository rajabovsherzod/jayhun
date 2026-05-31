"use client";

import { Button } from "@/components/base/buttons/button";
import { ArrowRight } from "@untitledui/icons";
import { formatUzPhone, isValidUzPhone, toApiPhone } from "@/utils/phone-mask";
import { useSendOtp } from "./hooks/use-send-otp";

type Props = {
    phone: string;
    onChange: (v: string) => void;
    onSuccess: () => void;
    role: "buyer" | "seller";
    onRoleChange: (r: "buyer" | "seller") => void;
};

export const PhoneStep = ({ phone, onChange, onSuccess, role, onRoleChange }: Props) => {
    const { mutate, isPending, error } = useSendOtp();

    const isValid = isValidUzPhone(phone);
    const apiError = (error as any)?.response?.data?.message as string | undefined;

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatUzPhone(e.target.value);
        onChange(formatted);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid || isPending) return;
        mutate({ phone: toApiPhone(phone) }, { onSuccess });
    };

    const displayPhone = phone.startsWith("+998") ? phone : "+998";

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <h1 className="font-[family-name:var(--font-montserrat)] text-[28px] font-bold tracking-tight text-[#0d1412]">
                    Kirish yoki ro'yxatdan o'tish
                </h1>
                <p className="text-[15px] leading-relaxed text-[#4a5568]">
                    Telefon raqamingizni kiriting — SMS orqali tasdiqlash kodi yuboramiz.
                </p>
            </div>

            {/* Role selector */}
            <div className="flex gap-3">
                {(["buyer", "seller"] as const).map((r) => (
                    <button
                        key={r}
                        type="button"
                        onClick={() => onRoleChange(r)}
                        className={`flex flex-1 flex-col items-center gap-2 rounded-xl border-2 px-3 py-3.5 transition-all ${
                            role === r
                                ? "border-[#325f3f] bg-[#325f3f]/5"
                                : "border-[#e2e8e4] bg-white hover:border-[#325f3f]/30"
                        }`}
                    >
                        <span className={`material-symbols-outlined icon-fill text-[24px] ${role === r ? "text-[#325f3f]" : "text-[#94a3b8]"}`}>
                            {r === "buyer" ? "shopping_bag" : "agriculture"}
                        </span>
                        <div className="text-center">
                            <p className={`text-[13px] font-semibold ${role === r ? "text-[#325f3f]" : "text-[#475569]"}`}>
                                {r === "buyer" ? "Xaridor" : "Fermer"}
                            </p>
                            <p className="text-[10px] text-[#94a3b8]">
                                {r === "buyer" ? "Mahsulot sotib olaman" : "Mahsulot sotaman"}
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Phone input */}
            <div className="flex flex-col gap-2">
                <label className="text-[13px] font-semibold text-[#1a2e1e]">
                    Telefon raqam <span className="text-[#814637]">*</span>
                </label>

                <div className={`
                    relative flex items-center overflow-hidden rounded-xl border-2 bg-white
                    transition-all duration-200
                    ${apiError
                        ? "border-[#e53e3e] ring-4 ring-[#e53e3e]/10"
                        : "border-[#c8d8cc] focus-within:border-[#325f3f] focus-within:ring-4 focus-within:ring-[#325f3f]/10"
                    }
                `}>
                    {/* Flag + prefix */}
                    <div className="flex shrink-0 items-center gap-2 border-r border-[#e2e8e4] bg-[#f7fbf8] px-3.5 py-3.5">
                        <span className="text-[18px] leading-none">🇺🇿</span>
                        <span className="text-[14px] font-semibold text-[#325f3f]">+998</span>
                    </div>

                    {/* Input field */}
                    <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        autoFocus
                        placeholder="(90) 333-33-33"
                        value={displayPhone.replace(/^\+998\s?/, "")}
                        onChange={handleInput}
                        className="
                            flex-1 bg-transparent px-4 py-3.5 text-[15px] font-medium
                            text-[#0d1412] placeholder:text-[#a0adb4]
                            outline-none tracking-wide
                        "
                    />

                    {/* Valid check indicator */}
                    {isValid && (
                        <div className="mr-3 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#38a169]">
                            <svg className="size-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Error / hint */}
                {apiError ? (
                    <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#e53e3e]">
                        <span className="material-symbols-outlined text-[14px]">error</span>
                        {apiError}
                    </p>
                ) : (
                    <p className="text-[12px] text-[#718096]">
                        Misol: <span className="font-medium text-[#4a5568]">(90) 333-33-33</span>
                    </p>
                )}
            </div>

            {/* Submit */}
            <Button
                color="primary"
                size="lg"
                type="submit"
                isLoading={isPending}
                isDisabled={!isValid || isPending}
                showTextWhileLoading
                iconTrailing={ArrowRight}
                className="w-full"
            >
                {isPending ? "Yuborilmoqda…" : "SMS kod yuborish"}
            </Button>
        </form>
    );
};
