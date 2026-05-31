"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { DialogTrigger as AriaDialogTrigger } from "react-aria-components";
import { XClose } from "@untitledui/icons";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { useUpdateProfile } from "@/components/auth/hooks/use-update-profile";
import { getInitials } from "@/utils/get-initials";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    currentFullName: string;
};

export const EditProfileModal = ({ isOpen, onClose, currentFullName }: Props) => {
    const splitName = (name: string) => {
        const parts = name.trim().split(/\s+/);
        return { first: parts[0] ?? "", last: parts.slice(1).join(" ") };
    };

    const [firstName, setFirstName] = useState(() => splitName(currentFullName).first);
    const [lastName, setLastName] = useState(() => splitName(currentFullName).last);

    useEffect(() => {
        if (isOpen) {
            const { first, last } = splitName(currentFullName);
            setFirstName(first);
            setLastName(last);
        }
    }, [isOpen, currentFullName]);

    const { mutate, isPending, error, reset } = useUpdateProfile();
    const { update: updateSession } = useSession();

    const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
    const isValid = firstName.trim().length >= 2;

    const handleSave = () => {
        if (!isValid || isPending) return;
        mutate(
            { full_name: fullName },
            {
                onSuccess: async () => {
                    await updateSession({ full_name: fullName });
                    onClose();
                },
            },
        );
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    const apiError = (error as any)?.response?.data?.message as string | undefined;

    return (
        <AriaDialogTrigger isOpen={isOpen} onOpenChange={(v) => !v && handleClose()}>
            <span aria-hidden />

            <ModalOverlay>
                <Modal className="sm:max-w-[440px]">
                    <Dialog>
                        <div className="w-full overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-[#c1c9bf]/20">

                            {/* ── Header ─────────────────────────────────── */}
                            <div className="flex items-center justify-between border-b border-[#e8eae8] px-6 py-4">
                                <div>
                                    <h2 className="font-[family-name:var(--font-montserrat)] text-[16px] font-bold text-primary">
                                        Profilni tahrirlash
                                    </h2>
                                    <p className="mt-0.5 text-[12px] text-tertiary">Ism va familiyangizni yangilang</p>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="flex size-8 items-center justify-center rounded-lg text-fg-quaternary transition-colors hover:bg-secondary hover:text-fg-tertiary"
                                >
                                    <XClose className="size-4" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-5 p-6">

                                {/* ── Avatar preview ─────────────────────── */}
                                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a3d27] via-[#225031] to-[#2d5a3a] p-5">
                                    <div
                                        className="absolute inset-0 opacity-[0.06]"
                                        style={{ backgroundImage: "radial-gradient(#cbfed4 1px,transparent 1px)", backgroundSize: "20px 20px" }}
                                    />
                                    <div className="relative z-10 flex items-center gap-4">
                                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-2 ring-white/20 backdrop-blur-sm">
                                            <span className="font-[family-name:var(--font-montserrat)] text-[18px] font-bold text-white leading-none">
                                                {isValid ? getInitials(fullName) : "?"}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-[family-name:var(--font-montserrat)] text-[15px] font-bold text-white">
                                                {isValid ? fullName : "Ism kiriting…"}
                                            </p>
                                            <p className="mt-0.5 text-[12px] text-[#8ecf9c]">Ko'rinish shunday bo'ladi</p>
                                        </div>
                                    </div>
                                </div>

                                {/* ── Inputs ─────────────────────────────── */}
                                <div className="flex flex-col gap-4">
                                    <Input
                                        label="Ism"
                                        placeholder="Masalan: Jasur"
                                        value={firstName}
                                        onChange={setFirstName}
                                        isRequired
                                        size="md"
                                        isInvalid={firstName.length > 0 && firstName.trim().length < 2}
                                        hint={firstName.length > 0 && firstName.trim().length < 2 ? "Kamida 2 ta harf" : undefined}
                                    />
                                    <Input
                                        label="Familiya"
                                        placeholder="Masalan: Toshmatov"
                                        value={lastName}
                                        onChange={setLastName}
                                        size="md"
                                    />
                                </div>

                                {apiError && (
                                    <p className="rounded-xl bg-red-50 px-4 py-2.5 text-[13px] text-red-600 ring-1 ring-red-100">
                                        {apiError}
                                    </p>
                                )}

                                {/* ── Actions ────────────────────────────── */}
                                <div className="flex gap-3">
                                    <div className="flex-1">
                                        <Button
                                            color="secondary"
                                            size="md"
                                            onClick={handleClose}
                                            disabled={isPending}
                                        >
                                            Bekor qilish
                                        </Button>
                                    </div>
                                    <div className="flex-1">
                                        <Button
                                            color="primary"
                                            size="md"
                                            onClick={handleSave}
                                            isLoading={isPending}
                                            isDisabled={!isValid}
                                        >
                                            Saqlash
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                </Modal>
            </ModalOverlay>
        </AriaDialogTrigger>
    );
};
