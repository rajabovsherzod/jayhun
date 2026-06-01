"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cartApi, buyerOrdersApi, type PaymentMethod, type DeliveryType, type CartItem } from "@/lib/buyer-api";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { NativeSelect } from "@/components/base/select/select-native";
import { CheckCircle } from "@untitledui/icons";

const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(Math.round(n));

const PAYMENT_OPTIONS = [
    { value: "cash",   label: "Naqd pul" },
    { value: "card",   label: "Karta" },
    { value: "click",  label: "Click" },
    { value: "payme",  label: "Payme" },
    { value: "uzcard", label: "Uzcard" },
];

const DELIVERY_OPTIONS = [
    { value: "seller_delivery",   label: "Savdogar yetkazadi" },
    { value: "platform_delivery", label: "Platforma yetkazadi" },
    { value: "pickup",            label: "O'zi olib ketadi" },
];

const UZ_REGIONS = [
    "Toshkent shahri", "Toshkent viloyati", "Samarqand viloyati",
    "Buxoro viloyati", "Farg'ona viloyati", "Andijon viloyati",
    "Namangan viloyati", "Qashqadaryo viloyati", "Surxondaryo viloyati",
    "Xorazm viloyati", "Navoiy viloyati", "Jizzax viloyati",
    "Sirdaryo viloyati", "Qoraqalpog'iston Respublikasi",
];

export default function CheckoutPage() {
    // ── Barcha hooks top'da ─────────────────────────────────
    const { data: session, status } = useSession();
    const router = useRouter();
    const qc = useQueryClient();
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
    const [deliveryType, setDeliveryType] = useState<DeliveryType>("seller_delivery");
    const [region, setRegion] = useState("");
    const [district, setDistrict] = useState("");
    const [street, setStreet] = useState("");
    const [notes, setNotes] = useState("");
    const [success, setSuccess] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const { data: cart, isLoading } = useQuery({
        queryKey: ["cart"],
        queryFn: cartApi.get,
        enabled: isBuyer,
    });

    const items = cart?.items ?? [];
    const availableItems = items.filter((i: CartItem) => i.isAvailable);
    const shopId = availableItems[0]?.product?.shop?.id ?? "";
    const shopName = availableItems[0]?.product?.shop?.name ?? "";
    const subtotal = availableItems.reduce((s: number, i: CartItem) => s + i.currentPrice * Number(i.quantity), 0);

    const addressValid = deliveryType === "pickup" || (region.trim() && district.trim() && street.trim());
    const formValid = availableItems.length > 0 && !!shopId && !!addressValid;

    const { mutate: placeOrder, isPending } = useMutation({
        mutationFn: () => buyerOrdersApi.checkout({
            shop_id: shopId,
            items: availableItems.map((i: CartItem) => ({ product_id: i.product.id, quantity: Number(i.quantity) })),
            payment_method: paymentMethod,
            delivery_type: deliveryType,
            delivery_address: deliveryType === "pickup"
                ? { region: "N/A", district: "N/A", street: "O'zi olib ketadi" }
                : { region, district, street },
            notes: notes.trim() || undefined,
        }),
        onSuccess: (order) => {
            qc.invalidateQueries({ queryKey: ["cart"] });
            setSuccess(order.id);
        },
        onError: (e: any) => {
            setApiError(e?.response?.data?.message ?? "Xato yuz berdi. Qayta urinib ko'ring.");
        },
    });

    // Auth redirect
    useEffect(() => {
        if (status !== "loading" && !isBuyer) router.replace("/auth");
    }, [isBuyer, status, router]);

    // Bo'sh savat redirect
    useEffect(() => {
        if (!isLoading && !success && cart && items.length === 0) {
            router.replace("/cart");
        }
    }, [isLoading, success, cart, items.length, router]);

    // ── Render ──────────────────────────────────────────────

    if (status === "loading" || (isBuyer && isLoading)) {
        return (
            <div className="mx-auto w-full max-w-[900px] px-4 py-8 md:px-8">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="mb-4 h-28 animate-pulse rounded-2xl bg-[#e8eae8]" />
                ))}
            </div>
        );
    }

    if (success) {
        return (
            <div className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-6 px-4 py-16 text-center">
                <div className="flex size-20 items-center justify-center rounded-full bg-[#e8f5e9]">
                    <CheckCircle className="size-10 text-[#325f3f]" />
                </div>
                <div>
                    <h2 className="text-[22px] font-bold text-primary">Buyurtma qabul qilindi!</h2>
                    <p className="mt-2 text-[13px] text-secondary">Savdogar tez orada tasdiqlab, siz bilan bog'lanadi.</p>
                </div>
                <div className="flex gap-3">
                    <Button color="secondary" size="md" onClick={() => router.push("/orders")}>Buyurtmalarim</Button>
                    <Button color="primary" size="md" onClick={() => router.push("/products")}>Davom ettirish</Button>
                </div>
            </div>
        );
    }

    if (items.length === 0) return null;

    return (
        <div className="mx-auto w-full max-w-[960px] px-4 py-6 md:px-8 md:py-10">
            <h1 className="mb-6 text-[20px] font-bold text-primary">Buyurtma rasmiylashtirish</h1>

            <div className="grid gap-5 lg:grid-cols-5">
                {/* Left: form */}
                <div className="flex flex-col gap-4 lg:col-span-3">
                    {/* Yetkazish */}
                    <Card title="Yetkazib berish" icon="local_shipping">
                        <div className="grid grid-cols-3 gap-2">
                            {DELIVERY_OPTIONS.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setDeliveryType(opt.value as DeliveryType)}
                                    className={`rounded-xl py-2.5 text-[12px] font-semibold ring-1 transition-all ${
                                        deliveryType === opt.value
                                            ? "bg-[#325f3f] text-white ring-[#325f3f]"
                                            : "bg-white text-primary ring-[#c1c9bf]/40 hover:ring-[#325f3f]/40"
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Manzil */}
                    {deliveryType !== "pickup" && (
                        <Card title="Yetkazish manzili" icon="location_on">
                            <div className="flex flex-col gap-3">
                                <NativeSelect
                                    label="Viloyat *"
                                    options={[
                                        { value: "", label: "Viloyatni tanlang…" },
                                        ...UZ_REGIONS.map((r) => ({ value: r, label: r })),
                                    ]}
                                    value={region}
                                    onChange={(e) => setRegion(e.target.value)}
                                    size="md"
                                />
                                <Input label="Tuman/Shahar *" placeholder="Yunusobod tumani" value={district} onChange={setDistrict} size="md" />
                                <Input label="Ko'cha, uy *" placeholder="Navruz ko'chasi 12-uy" value={street} onChange={setStreet} size="md" />
                            </div>
                        </Card>
                    )}

                    {/* To'lov */}
                    <Card title="To'lov usuli" icon="payments">
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {PAYMENT_OPTIONS.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setPaymentMethod(opt.value as PaymentMethod)}
                                    className={`rounded-xl py-2.5 text-[12px] font-semibold ring-1 transition-all ${
                                        paymentMethod === opt.value
                                            ? "bg-[#325f3f] text-white ring-[#325f3f]"
                                            : "bg-white text-primary ring-[#c1c9bf]/40 hover:ring-[#325f3f]/40"
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Izoh */}
                    <Card title="Izoh" icon="notes">
                        <TextArea value={notes} onChange={setNotes} rows={3} placeholder="Savdogar uchun (ixtiyoriy)…" />
                    </Card>
                </div>

                {/* Right: summary */}
                <div className="lg:col-span-2">
                    <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
                        <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-tertiary">Do'kon</p>
                        <p className="mb-4 text-[14px] font-bold text-primary">{shopName}</p>

                        <div className="mb-4 flex flex-col gap-2">
                            {availableItems.map((item: CartItem) => (
                                <div key={item.id} className="flex items-start justify-between gap-2">
                                    <p className="flex-1 text-[12px] leading-snug text-secondary line-clamp-2">
                                        {item.product.name_uz}
                                        <span className="text-tertiary"> × {item.quantity}</span>
                                    </p>
                                    <p className="shrink-0 text-[12px] font-bold text-primary">
                                        {fmt(item.currentPrice * Number(item.quantity))} so'm
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-between border-t border-[#f0eded] pt-3">
                            <span className="text-[14px] font-bold text-primary">Jami:</span>
                            <span className="text-[18px] font-bold text-[#325f3f]">{fmt(subtotal)} so'm</span>
                        </div>

                        {apiError && (
                            <div className="mt-3 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] font-semibold text-red-600 ring-1 ring-red-200">
                                {apiError}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => { setApiError(null); placeOrder(); }}
                            disabled={!formValid || isPending}
                            className="mt-4 w-full rounded-xl bg-[#325f3f] py-3 text-[14px] font-bold text-white transition-all hover:bg-[#2a5235] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isPending ? "Yuborilmoqda…" : "Buyurtmani tasdiqlash"}
                        </button>

                        {!formValid && availableItems.length > 0 && (
                            <p className="mt-2 text-center text-[11px] text-orange-500">
                                {deliveryType !== "pickup" && (!region || !district || !street)
                                    ? "Manzilni to'ldiring"
                                    : "Forma to'liq emas"}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Card({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
            <div className="mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined icon-fill text-[17px] text-[#325f3f]">{icon}</span>
                <h3 className="text-[13px] font-bold text-primary">{title}</h3>
            </div>
            {children}
        </div>
    );
}
