import Link from "next/link";

const NAV_COLS = [
    {
        title: "Kompaniya",
        links: [
            { href: "/about", label: "Biz haqimizda" },
            { href: "/sustainability", label: "Ekologiya" },
            { href: "/careers", label: "Ish joylari" },
        ],
    },
    {
        title: "Xizmatlar",
        links: [
            { href: "/delivery", label: "Yetkazib berish" },
            { href: "/quality", label: "Sifat nazorati" },
            { href: "/partner", label: "Hamkorlik" },
        ],
    },
    {
        title: "Yordam",
        links: [
            { href: "/help", label: "Yordam markazi" },
            { href: "/privacy", label: "Maxfiylik siyosati" },
            { href: "/terms", label: "Foydalanish shartlari" },
        ],
    },
];

export const SiteFooter = () => (
    <footer className="border-t border-[#c1c9bf]/20 bg-[#eef5f7]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-12">
            {/* Top row */}
            <div className="mb-10 flex flex-col justify-between gap-8 md:flex-row">
                {/* Brand */}
                <div className="max-w-xs">
                    <div className="mb-3 flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-[#325f3f]">
                            <span className="material-symbols-outlined icon-fill text-white text-[18px]">eco</span>
                        </div>
                        <span className="font-[family-name:var(--font-montserrat)] text-[17px] font-bold text-[#325f3f]">
                            AGRO MARKET
                        </span>
                    </div>
                    <p className="text-[14px] leading-relaxed text-[#414941]">
                        O'zbekistonning eng yirik qishloq xo'jaligi bozori. Fermerlarni xaridorlar bilan bog'laymiz.
                    </p>
                    {/* Social */}
                    <div className="mt-4 flex gap-2">
                        {["public", "share", "chat"].map((icon) => (
                            <a
                                key={icon}
                                href="#"
                                className="flex size-9 items-center justify-center rounded-full border border-[#c1c9bf]/30 text-[#414941] transition-colors hover:border-[#325f3f] hover:text-[#325f3f]"
                            >
                                <span className="material-symbols-outlined text-[18px]">{icon}</span>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Nav columns */}
                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                    {NAV_COLS.map(({ title, links }) => (
                        <div key={title}>
                            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-[#325f3f]">
                                {title}
                            </h4>
                            <ul className="flex flex-col gap-2">
                                {links.map(({ href, label }) => (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            className="text-[14px] text-[#414941] transition-colors hover:text-[#325f3f]"
                                        >
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom row */}
            <div className="flex flex-col items-center justify-between gap-2 border-t border-[#c1c9bf]/20 pt-6 md:flex-row">
                <p className="text-[13px] text-[#636E72]">
                    © 2024 Agro Market. Barcha huquqlar himoyalangan.
                </p>
                <p className="text-[13px] text-[#636E72]">
                    Fermadan Dasturxonga To'g'ridan-to'g'ri
                </p>
            </div>
        </div>
    </footer>
);
