"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/base/input/input";
import { InputNumber } from "@/components/base/input/input-number";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { TextArea } from "@/components/base/textarea/textarea";
import { api } from "@/lib/api-client";
import type { CreateProductDto } from "@/lib/seller-api";

const UNITS = [
    { value: "kg",    label: "Kilogramm (kg)" },
    { value: "gramm", label: "Gramm (g)" },
    { value: "tonna", label: "Tonna (t)" },
    { value: "litr",  label: "Litr (l)" },
    { value: "dona",  label: "Dona" },
    { value: "quti",  label: "Quti" },
];

type Category = { id: string; name_uz: string };

export interface ProductFormValues {
    dto: CreateProductDto;
    images: File[];
}

interface ProductFormProps {
    initial?: Partial<CreateProductDto>;
    existingImages?: { url: string; is_main: boolean }[];
    onSubmit: (values: ProductFormValues) => void;
    isLoading: boolean;
    submitLabel?: string;
}

export const ProductForm = ({
    initial = {},
    existingImages = [],
    onSubmit,
    isLoading,
    submitLabel = "Saqlash",
}: ProductFormProps) => {
    const [form, setForm] = useState<CreateProductDto>({
        name_uz:       initial.name_uz       ?? "",
        name_ru:       initial.name_ru       ?? "",
        description_uz: initial.description_uz ?? "",
        price:         initial.price         ?? 0,
        discount_price: initial.discount_price,
        unit:          initial.unit          ?? "kg",
        min_order_qty: initial.min_order_qty ?? 1,
        stock_qty:     initial.stock_qty     ?? 0,
        category_id:   initial.category_id,
        origin_region: initial.origin_region ?? "",
        is_organic:    initial.is_organic    ?? false,
        is_perishable: initial.is_perishable ?? false,
        requires_cold_chain: initial.requires_cold_chain ?? false,
        harvest_date:  initial.harvest_date  ?? "",
        low_stock_alert_qty: initial.low_stock_alert_qty ?? 5,
    });
    const [images, setImages] = useState<File[]>([]);

    const { data: categories } = useQuery<Category[]>({
        queryKey: ["categories"],
        queryFn: () => api.get<{ data: Category[] }>("/categories").then((r) => r.data.data),
        staleTime: 10 * 60 * 1000,
    });

    const set = <K extends keyof CreateProductDto>(key: K, val: CreateProductDto[K]) =>
        setForm((f) => ({ ...f, [key]: val }));

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        setImages((prev) => [...prev, ...files].slice(0, 10));
        e.target.value = "";
    };

    const removeImage = (i: number) =>
        setImages((prev) => prev.filter((_, idx) => idx !== i));

    const imagePreviews = images.map((f) => URL.createObjectURL(f));

    const valid =
        form.name_uz.trim().length >= 2 &&
        form.description_uz.trim().length >= 10 &&
        form.price > 0 &&
        form.stock_qty >= 0;

    return (
        <form
            onSubmit={(e) => { e.preventDefault(); if (valid) onSubmit({ dto: form, images }); }}
            className="flex flex-col gap-5"
        >
            {/* ── IMAGES ──────────────────────────────────────── */}
            <Card title="Rasmlar" icon="photo_library">
                {existingImages.length > 0 && (
                    <div className="mb-4">
                        <p className="mb-2 text-[12px] font-semibold text-tertiary uppercase tracking-wide">Mavjud rasmlar</p>
                        <div className="grid grid-cols-5 gap-2">
                            {existingImages.map((img, i) => (
                                <div key={i} className="relative aspect-square overflow-hidden rounded-xl">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                                    {img.is_main && (
                                        <span className="absolute bottom-1 left-1 rounded-md bg-[#325f3f] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                            Asosiy
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upload area */}
                <label className="block cursor-pointer">
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="sr-only"
                        onChange={handleImageSelect}
                    />
                    <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[#c1c9bf]/60 bg-[#f4fafd] py-8 text-center transition-colors hover:border-[#325f3f]/60 hover:bg-[#e8f5e9]/20">
                        <span className="material-symbols-outlined text-[40px] text-[#c1c9bf]">add_photo_alternate</span>
                        <p className="mt-2 text-[13px] font-semibold text-secondary">Rasmlarni tanlash uchun bosing</p>
                        <p className="text-[11px] text-tertiary">JPG, PNG, WEBP · Max 10 ta · Birinchi rasm asosiy bo'ladi</p>
                    </div>
                </label>

                {images.length > 0 && (
                    <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8">
                        {images.map((_, i) => (
                            <div key={i} className="relative aspect-square overflow-hidden rounded-xl">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imagePreviews[i]} alt="" className="h-full w-full object-cover" />
                                {i === 0 && (
                                    <span className="absolute bottom-1 left-1 rounded-md bg-[#325f3f] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                        Asosiy
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => removeImage(i)}
                                    className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-red-500"
                                >
                                    <span className="material-symbols-outlined text-[13px]">close</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* ── TWO COLUMN ROW ── */}
            <div className="grid gap-5 lg:grid-cols-2">
                {/* Asosiy ma'lumotlar */}
                <Card title="Asosiy ma'lumotlar" icon="info">
                    <div className="flex flex-col gap-4">
                        {categories && (
                            <NativeSelect
                                label="Kategoriya"
                                options={[
                                    { label: "Tanlang…", value: "" },
                                    ...categories.map((c) => ({ label: c.name_uz, value: c.id })),
                                ]}
                                value={form.category_id ?? ""}
                                onChange={(e) => set("category_id", e.target.value || undefined)}
                                size="md"
                            />
                        )}
                        <Input
                            label="Mahsulot nomi (O'zbek) *"
                            placeholder="Buxoro pomidori"
                            value={form.name_uz}
                            onChange={(v) => set("name_uz", v)}
                            size="md"
                        />
                        <Input
                            label="Nomi (Rus)"
                            placeholder="Томаты бухарские"
                            value={form.name_ru ?? ""}
                            onChange={(v) => set("name_ru", v)}
                            size="md"
                        />
                        <Input
                            label="Kelib chiqish hududi"
                            placeholder="Buxoro viloyati"
                            value={form.origin_region ?? ""}
                            onChange={(v) => set("origin_region", v)}
                            size="md"
                        />
                        <Input
                            label="Hosilga kirish sanasi"
                            placeholder="YYYY-MM-DD"
                            value={form.harvest_date ?? ""}
                            onChange={(v) => set("harvest_date", v)}
                            size="md"
                        />
                    </div>
                </Card>

                {/* Narx va miqdor */}
                <Card title="Narx va miqdor" icon="payments">
                    <div className="flex flex-col gap-4">
                        <NativeSelect
                            label="O'lchov birligi *"
                            options={UNITS}
                            value={form.unit}
                            onChange={(e) => set("unit", e.target.value as CreateProductDto["unit"])}
                            size="md"
                        />
                        <InputNumber label="Narx (so'm) *" minValue={0} value={form.price} onChange={(v) => set("price", v ?? 0)} />
                        <InputNumber label="Chegirma narx" minValue={0} value={form.discount_price} onChange={(v) => set("discount_price", v ?? undefined)} />
                        <div className="grid grid-cols-3 gap-3">
                            <InputNumber label="Mavjud *" minValue={0} value={form.stock_qty} onChange={(v) => set("stock_qty", v ?? 0)} />
                            <InputNumber label="Min buyurtma" minValue={1} value={form.min_order_qty ?? 1} onChange={(v) => set("min_order_qty", v ?? 1)} />
                            <InputNumber label="Ogohlantirish" minValue={0} value={form.low_stock_alert_qty ?? 5} onChange={(v) => set("low_stock_alert_qty", v ?? 5)} />
                        </div>
                    </div>
                </Card>
            </div>

            {/* ── DESCRIPTION ── */}
            <Card title="Tavsif" icon="description">
                <TextArea
                    label="Tavsif (O'zbek) *"
                    hint="Minimum 10 belgi"
                    value={form.description_uz}
                    onChange={(v) => set("description_uz", v)}
                    rows={4}
                    placeholder="Mahsulot haqida batafsil yozing…"
                />

                <div className="mt-4 flex flex-wrap gap-4">
                    <Checkbox label="Organik mahsulot" isSelected={form.is_organic} onChange={(v) => set("is_organic", v)} />
                    <Checkbox label="Tez buziladigan" isSelected={form.is_perishable} onChange={(v) => set("is_perishable", v)} />
                    {form.is_perishable && (
                        <Checkbox label="Sovuq zanjir kerak" isSelected={form.requires_cold_chain} onChange={(v) => set("requires_cold_chain", v)} />
                    )}
                </div>

                {/* Perishable maydonlar — faqat is_perishable yoqilganda */}
                {form.is_perishable && (
                    <div className="mt-4 rounded-xl border border-orange-100 bg-orange-50 p-4">
                        <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-orange-700">🍅 Tez buziladigan mahsulot ma'lumotlari</p>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Input
                                label="Yig'ish sanasi (harvest)"
                                type="date"
                                value={form.harvest_date ?? ""}
                                onChange={(v) => set("harvest_date", v)}
                            />
                            <Input
                                label="Yaroqlilik muddati *"
                                type="date"
                                value={(form as any).expiry_date ?? ""}
                                onChange={(v) => setForm((f) => ({ ...f, expiry_date: v } as any))}
                            />
                            <InputNumber
                                label="Saqlash muddati (kun)"
                                minValue={0}
                                value={(form as any).shelf_life_days}
                                onChange={(v) => setForm((f) => ({ ...f, shelf_life_days: v }))}
                            />
                            <InputNumber
                                label="Oldindan buyurtma (kun)"
                                minValue={0}
                                value={(form as any).max_preorder_days ?? 0}
                                onChange={(v) => setForm((f) => ({ ...f, max_preorder_days: v ?? 0 }))}
                            />
                            <InputNumber
                                label="Saqlash harorat min (°C)"
                                value={(form as any).storage_temp_min}
                                onChange={(v) => setForm((f) => ({ ...f, storage_temp_min: v }))}
                            />
                            <InputNumber
                                label="Saqlash harorat max (°C)"
                                value={(form as any).storage_temp_max}
                                onChange={(v) => setForm((f) => ({ ...f, storage_temp_max: v }))}
                            />
                        </div>
                    </div>
                )}
            </Card>

            <Button
                color="primary"
                size="lg"
                type="submit"
                isDisabled={!valid || isLoading}
                isLoading={isLoading}
                showTextWhileLoading
            >
                {images.length > 0 ? `${submitLabel} + ${images.length} rasm yuklash` : submitLabel}
            </Button>
        </form>
    );
};

// ── Sub-components ────────────────────────────────────────────────────────

const Card = ({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) => (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
        <div className="mb-5 flex items-center gap-2">
            <span className="material-symbols-outlined icon-fill text-[18px] text-[#325f3f]">{icon}</span>
            <h3 className="text-[14px] font-bold text-primary">{title}</h3>
        </div>
        {children}
    </div>
);

