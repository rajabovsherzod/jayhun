type Stat = { value: string; label: string };

const STATS: Stat[] = [
    { value: "2M+", label: "kg sotilgan" },
    { value: "1,247", label: "Fermer" },
    { value: "48h", label: "Yetkazish" },
    { value: "4.9★", label: "Reyting" },
];

export const HeroStats = () => (
    <div className="flex items-center gap-6 flex-wrap">
        {STATS.map(({ value, label }, i) => (
            <div key={label} className="flex items-center gap-6">
                <div className="flex flex-col">
                    <span className="font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-[#325f3f]">
                        {value}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#414941]">
                        {label}
                    </span>
                </div>
                {i < STATS.length - 1 && (
                    <div className="h-8 w-px bg-[#c1c9bf]/40" />
                )}
            </div>
        ))}
    </div>
);
