import Link from "next/link";

export const SellerCtaBanner = () => (
    <section className="relative overflow-hidden rounded-2xl bg-[#325f3f] shadow-ambient-lg">
        {/* Dot grid pattern */}
        <div
            className="absolute inset-0 opacity-10"
            style={{
                backgroundImage: "radial-gradient(#cbfed4 1px, transparent 1px)",
                backgroundSize: "20px 20px",
            }}
        />

        {/* Corner glow */}
        <div className="absolute -top-16 -right-16 size-64 rounded-full bg-[#4a7856] blur-3xl opacity-40 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-between gap-8 p-8 md:flex-row md:p-12">
            {/* Text */}
            <div className="max-w-xl text-center md:text-left">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#cbfed4]/15 px-4 py-1.5">
                    <span className="material-symbols-outlined icon-fill text-[#a1d2aa] text-[16px]">agriculture</span>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#a1d2aa]">
                        Fermerlar uchun
                    </span>
                </div>
                <h2 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold text-white md:text-[32px]">
                    Fermermisiz? Bizga qo'shiling!
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#a1d2aa]">
                    O'z mahsulotlaringizni to'g'ridan-to'g'ri xaridorlarga soting.
                    Vositachilarsiz, adolatli narxlarda va keng bozorda.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                        href="/become-seller"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-[14px] font-bold text-[#325f3f] transition-all hover:bg-[#FDF9F3] hover:shadow-ambient active:scale-[0.98]"
                    >
                        <span className="material-symbols-outlined text-[18px]">storefront</span>
                        Sotuvchi bo'lish
                    </Link>
                    <Link
                        href="/how-it-works"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-[14px] font-semibold text-white transition-all hover:bg-white/10"
                    >
                        Qanday ishlaydi?
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </Link>
                </div>
            </div>

            {/* Decorative illustration */}
            <div className="hidden md:flex size-44 shrink-0 flex-col items-center justify-center rounded-full border border-white/10 bg-white/8 backdrop-blur-sm">
                <span className="material-symbols-outlined icon-fill text-[#cbfed4] text-[72px]">handshake</span>
            </div>
        </div>
    </section>
);
