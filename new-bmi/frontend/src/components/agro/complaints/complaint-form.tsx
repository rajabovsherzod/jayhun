"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { buyerComplaintsApi } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";
import { NativeSelect } from "@/components/base/select/select-native";
import { FileTrigger } from "@/components/base/file-upload-trigger/file-upload-trigger";
import { Upload01, AlertCircle } from "@untitledui/icons";

const COMPLAINT_TYPES = [
    { value: "product_quality",  label: "Mahsulot sifati yomon" },
    { value: "wrong_product",    label: "Noto'g'ri mahsulot keldi" },
    { value: "wrong_quantity",   label: "Miqdor noto'g'ri" },
    { value: "not_delivered",    label: "Yetkazilmadi" },
    { value: "late_delivery",    label: "Kech yetkazildi" },
    { value: "payment_issue",    label: "To'lov muammosi" },
];

interface Props {
    orderId: string;
    isPerishable?: boolean;
    onSuccess: () => void;
    onCancel: () => void;
}

export const ComplaintForm = ({ orderId, isPerishable, onSuccess, onCancel }: Props) => {
    const [type, setType] = useState("product_quality");
    const [description, setDescription] = useState("");
    const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

    const { mutate, isPending } = useMutation({
        mutationFn: async () => {
            const complaint = await buyerComplaintsApi.create({ order_id: orderId, type, description });
            if (evidenceFiles.length > 0) {
                await buyerComplaintsApi.addEvidence(
                    complaint.id,
                    evidenceFiles.map((f) => ({
                        file_url: URL.createObjectURL(f),
                        file_type: f.type.startsWith("image") ? "image" : "document",
                    })),
                );
            }
            return complaint;
        },
        onSuccess,
    });

    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
            <div className="mb-4 flex items-center gap-2">
                <AlertCircle className="size-5 text-red-500" />
                <p className="text-[15px] font-bold text-primary">Shikoyat yuborish</p>
            </div>

            {isPerishable && (
                <div className="mb-4 rounded-xl bg-orange-50 px-3 py-2.5 ring-1 ring-orange-100">
                    <p className="text-[12px] font-semibold text-orange-700">
                        ⚠️ Tez buziladigan mahsulot — yetkazilgandan 24 soat ichida shikoyat bering
                    </p>
                </div>
            )}

            <div className="flex flex-col gap-4">
                <NativeSelect
                    label="Shikoyat turi"
                    options={COMPLAINT_TYPES}
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    size="md"
                />

                <TextArea
                    label="Tavsif"
                    placeholder="Muammoni batafsil yozing..."
                    value={description}
                    onChange={setDescription}
                    rows={4}
                    isRequired
                />

                <div>
                    <p className="mb-1.5 text-[13px] font-semibold text-primary">Foto dalil (ixtiyoriy)</p>
                    <FileTrigger
                        allowsMultiple
                        acceptedFileTypes={["image/*"]}
                        onSelect={(files) => setEvidenceFiles(Array.from(files ?? []))}
                    >
                        <Button color="secondary" size="sm" iconLeading={Upload01}>
                            Rasm yuklash
                        </Button>
                    </FileTrigger>
                    {evidenceFiles.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {evidenceFiles.map((f, i) => (
                                <div key={i} className="relative overflow-hidden rounded-xl">
                                    <img src={URL.createObjectURL(f)} alt="" className="size-16 object-cover" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex gap-3">
                    <Button color="secondary" size="sm" onClick={onCancel}>Bekor</Button>
                    <Button
                        color="primary-destructive"
                        size="sm"
                        isLoading={isPending}
                        showTextWhileLoading
                        isDisabled={description.trim().length < 10}
                        onClick={() => mutate()}
                    >
                        Shikoyat yuborish
                    </Button>
                </div>
            </div>
        </div>
    );
};
