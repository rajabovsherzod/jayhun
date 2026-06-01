"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { complaintsApi } from "@/lib/seller-api";
import { PageHeader } from "@/components/agro/seller/page-header";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { FileTrigger } from "@/components/base/file-upload-trigger/file-upload-trigger";
import { AlertCircle, CheckCircle, Upload01, MessageChatCircle } from "@untitledui/icons";

// ── Constants ─────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
    product_quality:  "Mahsulot sifati",
    wrong_product:    "Noto'g'ri mahsulot",
    wrong_quantity:   "Noto'g'ri miqdor",
    not_delivered:    "Yetkazilmadi",
    late_delivery:    "Kechikdi",
    payment_issue:    "To'lov muammosi",
    seller_fraud:     "Savdogar firibgarligi",
};

type ComplaintStatus =
    | "open" | "seller_responded" | "disputed"
    | "refund_agreed" | "refund_approved"
    | "closed_no_refund" | "closed";

const STATUS_CFG: Record<ComplaintStatus, { label: string; badge: string; dot: string }> = {
    open:             { label: "Ochiq",             dot: "bg-red-500",    badge: "bg-red-50 text-red-600 ring-red-200" },
    seller_responded: { label: "Javob berildi",     dot: "bg-amber-500",  badge: "bg-amber-50 text-amber-700 ring-amber-200" },
    disputed:         { label: "Bahsli",             dot: "bg-orange-500", badge: "bg-orange-50 text-orange-700 ring-orange-200" },
    refund_agreed:    { label: "Qaytarish kelishildi", dot: "bg-blue-500", badge: "bg-blue-50 text-blue-700 ring-blue-200" },
    refund_approved:  { label: "Qaytarish tasdiqlandi", dot: "bg-purple-500", badge: "bg-purple-50 text-purple-700 ring-purple-200" },
    closed_no_refund: { label: "Yopildi (qaytarishsiz)", dot: "bg-gray-400", badge: "bg-gray-100 text-gray-600 ring-gray-200" },
    closed:           { label: "Yopildi",            dot: "bg-[#325f3f]",  badge: "bg-[#e8f5e9] text-[#225031] ring-[#c8e6c9]" },
};

// ── Page ──────────────────────────────────────────────────────────────────

export default function SellerComplaintsPage() {
    const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const qc = useQueryClient();

    const { data: complaints = [], isLoading } = useQuery({
        queryKey: ["seller-complaints"],
        queryFn: complaintsApi.getList,
    });

    const filtered =
        filter === "pending"
            ? complaints.filter((c: any) => c.status === "open")
            : filter === "done"
            ? complaints.filter((c: any) => !["open", "seller_responded"].includes(c.status))
            : complaints;

    const pendingCount = complaints.filter((c: any) => c.status === "open").length;

    const selected = selectedId ? complaints.find((c: any) => c.id === selectedId) : null;

    return (
        <div className="flex flex-col gap-0">
            <PageHeader
                title="Shikoyatlar"
                subtitle={`${complaints.length} ta shikoyat${pendingCount > 0 ? ` · ${pendingCount} ta javob kutmoqda` : ""}`}
                icon="report"
            />

            <div className="flex flex-col gap-5">
                {/* Filter tabs */}
                <div className="flex gap-2">
                    {([
                        { key: "all",     label: "Barchasi",         count: complaints.length },
                        { key: "pending", label: "Javob kutmoqda",   count: pendingCount },
                        { key: "done",    label: "Yakunlangan",      count: complaints.length - pendingCount },
                    ] as const).map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setFilter(tab.key)}
                            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold transition-all ${
                                filter === tab.key
                                    ? "bg-[#325f3f] text-white"
                                    : "bg-white text-secondary ring-1 ring-[#c1c9bf]/30 hover:ring-[#325f3f]/30"
                            }`}
                        >
                            {tab.label}
                            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                filter === tab.key ? "bg-white/20 text-white" : "bg-[#f0f7f2] text-[#325f3f]"
                            }`}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="flex flex-col gap-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#e8eae8]" />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center gap-4 rounded-2xl bg-white py-20 text-center shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#f0f7f2]">
                            <MessageChatCircle className="size-8 text-[#325f3f]/40" />
                        </div>
                        <div>
                            <p className="text-[15px] font-semibold text-primary">Shikoyatlar yo'q</p>
                            <p className="mt-1 text-[13px] text-tertiary">Do'koningizga hali shikoyat kelmagan</p>
                        </div>
                    </div>
                ) : (
                    <div className={`grid gap-4 ${selected ? "lg:grid-cols-2" : ""}`}>
                        {/* List */}
                        <div className="flex flex-col gap-3">
                            {filtered.map((c: any) => (
                                <ComplaintCard
                                    key={c.id}
                                    complaint={c}
                                    selected={selectedId === c.id}
                                    onClick={() => setSelectedId(selectedId === c.id ? null : c.id)}
                                />
                            ))}
                        </div>

                        {/* Detail panel */}
                        {selected && (
                            <ComplaintDetail
                                complaint={selected}
                                onClose={() => setSelectedId(null)}
                                onResponded={() => {
                                    qc.invalidateQueries({ queryKey: ["seller-complaints"] });
                                    setSelectedId(null);
                                }}
                            />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Complaint Card ─────────────────────────────────────────────────────────

function ComplaintCard({
    complaint: c,
    selected,
    onClick,
}: {
    complaint: any;
    selected: boolean;
    onClick: () => void;
}) {
    const cfg = STATUS_CFG[c.status as ComplaintStatus] ?? STATUS_CFG.open;
    const dateStr = new Date(c.created_at).toLocaleDateString("uz-UZ", {
        day: "2-digit", month: "short", year: "numeric",
    });

    return (
        <button
            onClick={onClick}
            className={`w-full rounded-2xl bg-white p-4 text-left shadow-sm ring-1 transition-all ${
                selected
                    ? "ring-[#325f3f]/40 shadow-md"
                    : "ring-[#c1c9bf]/20 hover:ring-[#325f3f]/20 hover:shadow-md"
            }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <span className={`size-2 shrink-0 rounded-full ${cfg.dot}`} />
                        <span className="text-[13px] font-bold text-primary truncate">
                            {TYPE_LABELS[c.type] ?? c.type}
                        </span>
                    </div>
                    <p className="pl-4 line-clamp-2 text-[12px] text-secondary">{c.description}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${cfg.badge}`}>
                        {cfg.label}
                    </span>
                    <span className="text-[11px] text-tertiary">{dateStr}</span>
                </div>
            </div>

            {c.status === "open" && (
                <div className="mt-2 ml-4 flex items-center gap-1.5 text-[11px] font-semibold text-amber-600">
                    <AlertCircle className="size-3.5" />
                    Javob kutilmoqda
                </div>
            )}
        </button>
    );
}

// ── Complaint Detail ───────────────────────────────────────────────────────

function ComplaintDetail({
    complaint: c,
    onClose,
    onResponded,
}: {
    complaint: any;
    onClose: () => void;
    onResponded: () => void;
}) {
    const [response, setResponse] = useState(c.seller_response ?? "");
    const [agreeRefund, setAgreeRefund] = useState(false);

    const [uploading, setUploading] = useState(false);

    const { mutate: respond, isPending } = useMutation({
        mutationFn: () => complaintsApi.respond(c.id, { response, agree_refund: agreeRefund }),
        onSuccess: onResponded,
    });

    const handleEvidenceUpload = async (files: FileList | null) => {
        const fileArr = Array.from(files ?? []);
        if (!fileArr.length) return;
        setUploading(true);
        try {
            await complaintsApi.addEvidence(
                c.id,
                fileArr.map((f) => ({ file_url: URL.createObjectURL(f), file_type: f.type.startsWith("image") ? "image" : "document" })),
            );
            onResponded();
        } finally {
            setUploading(false);
        }
    };

    const cfg = STATUS_CFG[c.status as ComplaintStatus] ?? STATUS_CFG.open;
    const canRespond = c.status === "open";

    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
            {/* Header */}
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${cfg.badge}`}>
                        {cfg.label}
                    </span>
                    <h3 className="mt-2 text-[15px] font-bold text-primary">{TYPE_LABELS[c.type] ?? c.type}</h3>
                    <p className="text-[11px] text-tertiary">
                        {new Date(c.created_at).toLocaleString("uz-UZ")}
                    </p>
                </div>
                <button onClick={onClose} className="text-tertiary hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
            </div>

            {/* Xaridor shikoyati */}
            <div className="mb-4 rounded-xl bg-red-50 p-3.5 ring-1 ring-red-100">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-red-500">Xaridor shikoyati</p>
                <p className="text-[13px] text-primary leading-relaxed">{c.description}</p>
            </div>

            {/* Dalillar */}
            {c.evidences?.length > 0 && (
                <div className="mb-4">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-tertiary">Dalillar ({c.evidences.length})</p>
                    <div className="flex flex-wrap gap-2">
                        {c.evidences.map((ev: any, i: number) => (
                            <a
                                key={i}
                                href={ev.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 rounded-lg bg-[#f0f7f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#325f3f] transition-colors hover:bg-[#e0eee0]"
                            >
                                <span className="material-symbols-outlined text-[13px]">
                                    {ev.file_type === "image" ? "image" : "attach_file"}
                                </span>
                                Dalil {i + 1}
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Mavjud javob */}
            {c.seller_response && (
                <div className="mb-4 rounded-xl bg-[#e8f5e9] p-3.5 ring-1 ring-[#c8e6c9]">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#325f3f]">Sizning javobingiz</p>
                    <p className="text-[13px] text-primary leading-relaxed">{c.seller_response}</p>
                </div>
            )}

            {/* Moderator qarori */}
            {c.moderator_decision && (
                <div className="mb-4 rounded-xl bg-purple-50 p-3.5 ring-1 ring-purple-200">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-purple-600">Moderator qarori</p>
                    <p className="text-[13px] text-primary leading-relaxed">{c.moderator_decision}</p>
                    {c.refund_type && c.refund_type !== "none" && (
                        <p className="mt-1 text-[12px] font-semibold text-purple-700">
                            Qaytarish: {c.refund_type === "full" ? "To'liq" : "Qisman"}
                            {c.refund_amount ? ` · ${c.refund_amount.toLocaleString()} so'm` : ""}
                        </p>
                    )}
                </div>
            )}

            {/* Kontr-dalil yuklash */}
            {["open", "seller_responded", "disputed"].includes(c.status) && (
                <div className="mb-4">
                    <FileTrigger
                        allowsMultiple
                        acceptedFileTypes={["image/*", ".pdf"]}
                        onSelect={handleEvidenceUpload}
                    >
                        <Button
                            color="secondary"
                            size="sm"
                            iconLeading={Upload01}
                            isLoading={uploading}
                            showTextWhileLoading
                        >
                            Dalil yuklash
                        </Button>
                    </FileTrigger>
                </div>
            )}

            {/* Javob berish formasi */}
            {canRespond && (
                <div className="border-t border-[#f0eded] pt-4">
                    <p className="mb-3 text-[13px] font-bold text-primary">Javob yozing</p>
                    <div className="mb-3">
                        <TextArea
                            value={response}
                            onChange={setResponse}
                            rows={4}
                            placeholder="Shikoyatga munosabatingizni bildiring…"
                        />
                    </div>

                    <div className="mb-4">
                        <Checkbox
                            label="Qaytarishga rozi man"
                            isSelected={agreeRefund}
                            onChange={setAgreeRefund}
                        />
                    </div>

                    <Button
                        color="primary"
                        size="md"
                        isDisabled={response.trim().length < 5 || isPending}
                        isLoading={isPending}
                        showTextWhileLoading
                        onClick={() => respond()}
                    >
                        Javob yuborish
                    </Button>
                </div>
            )}

            {!canRespond && c.status === "seller_responded" && (
                <div className="flex items-center gap-2 rounded-xl bg-[#e8f5e9] px-3 py-2.5">
                    <CheckCircle className="size-4 text-[#325f3f]" />
                    <span className="text-[12px] font-semibold text-[#225031]">Javobingiz yuborildi, admin ko'rib chiqmoqda</span>
                </div>
            )}
        </div>
    );
}
