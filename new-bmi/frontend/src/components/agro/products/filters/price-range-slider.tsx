"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN = 0;
const MAX = 5_000_000;
const STEP = 50_000;

const snap = (v: number) => Math.round(v / STEP) * STEP;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const fmt = (n: number) => new Intl.NumberFormat("uz-UZ").format(n);
const parse = (s: string) => Number(s.replace(/\s/g, "").replace(/,/g, "")) || 0;

interface PriceRangeSliderProps {
    minPrice?: string;
    maxPrice?: string;
    onChange: (min: string, max: string) => void;
}

export const PriceRangeSlider = ({ minPrice, maxPrice, onChange }: PriceRangeSliderProps) => {
    const [lo, setLo] = useState(minPrice ? Number(minPrice) : MIN);
    const [hi, setHi] = useState(maxPrice ? Number(maxPrice) : MAX);
    const [loInput, setLoInput] = useState(fmt(lo));
    const [hiInput, setHiInput] = useState(fmt(hi));

    const trackRef = useRef<HTMLDivElement>(null);
    const dragging = useRef<"lo" | "hi" | null>(null);

    useEffect(() => {
        const v = minPrice ? Number(minPrice) : MIN;
        setLo(v);
        setLoInput(fmt(v));
    }, [minPrice]);

    useEffect(() => {
        const v = maxPrice ? Number(maxPrice) : MAX;
        setHi(v);
        setHiInput(fmt(v));
    }, [maxPrice]);

    const commit = useCallback((newLo: number, newHi: number) => {
        onChange(newLo > MIN ? String(newLo) : "", newHi < MAX ? String(newHi) : "");
    }, [onChange]);

    const percentFromPointer = useCallback((clientX: number) => {
        const track = trackRef.current;
        if (!track) return 0;
        const rect = track.getBoundingClientRect();
        return clamp((clientX - rect.left) / rect.width, 0, 1);
    }, []);

    const valueFromPercent = (p: number) =>
        snap(clamp(MIN + p * (MAX - MIN), MIN, MAX));

    const startDrag = (thumb: "lo" | "hi") => (e: React.PointerEvent) => {
        e.preventDefault();
        dragging.current = thumb;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent) => {
        if (!dragging.current) return;
        const p = percentFromPointer(e.clientX);
        const v = valueFromPercent(p);
        if (dragging.current === "lo") {
            const newLo = clamp(v, MIN, hi - STEP);
            setLo(newLo);
            setLoInput(fmt(newLo));
        } else {
            const newHi = clamp(v, lo + STEP, MAX);
            setHi(newHi);
            setHiInput(fmt(newHi));
        }
    };

    const onPointerUp = () => {
        if (!dragging.current) return;
        dragging.current = null;
        commit(lo, hi);
    };

    const submitLoInput = () => {
        const v = snap(clamp(parse(loInput), MIN, hi - STEP));
        setLo(v);
        setLoInput(fmt(v));
        commit(v, hi);
    };

    const submitHiInput = () => {
        const v = snap(clamp(parse(hiInput), lo + STEP, MAX));
        setHi(v);
        setHiInput(fmt(v));
        commit(lo, v);
    };

    const loPercent = ((lo - MIN) / (MAX - MIN)) * 100;
    const hiPercent = ((hi - MIN) / (MAX - MIN)) * 100;

    return (
        <div className="space-y-4">
            {/* Slider track */}
            <div
                ref={trackRef}
                className="relative mx-2 h-8 cursor-pointer select-none"
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
            >
                {/* Track background */}
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#e5e2e1]" />

                {/* Active range */}
                <div
                    className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#325f3f]"
                    style={{ left: `${loPercent}%`, right: `${100 - hiPercent}%` }}
                />

                {/* Lo thumb */}
                <div
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[#325f3f] bg-white shadow-sm active:cursor-grabbing active:scale-110 transition-transform"
                    style={{ left: `${loPercent}%`, zIndex: lo > MAX * 0.9 ? 4 : 3 }}
                    onPointerDown={startDrag("lo")}
                />

                {/* Hi thumb */}
                <div
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-[#325f3f] bg-white shadow-sm active:cursor-grabbing active:scale-110 transition-transform"
                    style={{ left: `${hiPercent}%`, zIndex: 4 }}
                    onPointerDown={startDrag("hi")}
                />
            </div>

            {/* Editable value inputs */}
            <div className="flex items-center gap-2">
                <input
                    value={loInput}
                    onChange={(e) => setLoInput(e.target.value)}
                    onBlur={submitLoInput}
                    onKeyDown={(e) => e.key === "Enter" && submitLoInput()}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-[#fcf9f8] px-2 py-1.5 text-center text-[12px] text-secondary focus:border-[#325f3f] focus:outline-none focus:ring-1 focus:ring-[#325f3f]/20"
                />
                <span className="shrink-0 text-[12px] text-[#717971]">—</span>
                <input
                    value={hiInput}
                    onChange={(e) => setHiInput(e.target.value)}
                    onBlur={submitHiInput}
                    onKeyDown={(e) => e.key === "Enter" && submitHiInput()}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-[#fcf9f8] px-2 py-1.5 text-center text-[12px] text-secondary focus:border-[#325f3f] focus:outline-none focus:ring-1 focus:ring-[#325f3f]/20"
                />
            </div>
        </div>
    );
};
