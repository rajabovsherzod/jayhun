"use client";

import { useState } from "react";
import { SearchMd, MarkerPin01 } from "@untitledui/icons";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";

const REGIONS = [
    { value: "",            label: "Barcha hududlar" },
    { value: "toshkent",   label: "Toshkent" },
    { value: "samarqand",  label: "Samarqand" },
    { value: "fargona",    label: "Farg'ona" },
    { value: "buxoro",     label: "Buxoro" },
    { value: "namangan",   label: "Namangan" },
    { value: "andijon",    label: "Andijon" },
];

export const HeroSearchBar = () => {
    const [query, setQuery]   = useState("");
    const [region, setRegion] = useState("");

    const handleSearch = () => {
        const p = new URLSearchParams();
        if (query)  p.set("q", query);
        if (region) p.set("region", region);
        window.location.href = `/products?${p}`;
    };

    return (
        <div className="light-mode flex flex-col gap-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-ambient-lg md:flex-row md:items-center">

            {/* ── Qidiruv maydoni — Untitled UI Input ───────────────────── */}
            <Input
                icon={SearchMd}
                placeholder="Mahsulot qidirish..."
                value={query}
                onChange={setQuery}
                size="md"
                className="flex-1"
            />

            {/* ── Hudud — Untitled UI Input with leading icon ────────────── */}
            <div className="relative hidden min-w-[175px] md:block">
                <MarkerPin01 className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 size-4 text-fg-quaternary" />
                <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    aria-label="Hudud tanlang"
                    className="w-full appearance-none rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-8 text-sm font-medium text-neutral-900 shadow-xs outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                >
                    {REGIONS.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                </select>
                <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-neutral-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
            </div>

            {/* ── Button — Untitled UI Button ────────────────────────────── */}
            <Button
                color="primary"
                size="md"
                onClick={handleSearch}
                className="shrink-0"
            >
                Qidirish
            </Button>
        </div>
    );
};
